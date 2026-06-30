export interface GeoLocationDetails {
  landmark: string;
  city: string;
  ward: string;
  latitude?: number;
  longitude?: number;
}

// Preset popular areas in major Indian cities for dropdown fallback and mock suggestions
export const INDIAN_CITY_PRESETS: Record<string, { landmark: string; ward: string }[]> = {
  "Bengaluru": [
    { landmark: "Near Indiranagar Metro Station, 100 Feet Rd", ward: "Ward 80 (Hoysala Nagar)" },
    { landmark: "Opposite Sector 4 Central Park, HSR Layout", ward: "Ward 174 (HSR Layout)" },
    { landmark: "Beside Forum Mall, Koramangala 7th Block", ward: "Ward 151 (Koramangala)" },
    { landmark: "Near Whitefield Railway Station, Kadugodi", ward: "Ward 84 (Hagadur)" },
    { landmark: "Brigade Road Intersection, MG Road", ward: "Ward 111 (Shantala Nagar)" }
  ],
  "New Delhi": [
    { landmark: "Near Saket District Court, Saket Block G", ward: "Ward 64S (Saket)" },
    { landmark: "Opposite Metro Gate 3, Karol Bagh Market", ward: "Ward 95 (Karol Bagh)" },
    { landmark: "Connaught Place Outer Circle, Block F", ward: "Ward 101S (Connaught Place)" },
    { landmark: "Beside AIIMS Hospital Entrance, Ring Rd", ward: "Ward 160 (Safdarjung)" }
  ],
  "Mumbai": [
    { landmark: "Opposite Sector 15 Park, Vashi", ward: "Ward 12 (Vashi)" },
    { landmark: "Near Bandra Reclamation Promenade, Bandra West", ward: "Ward 94 (Bandra)" },
    { landmark: "Behind Phoenix Marketcity Mall, Kurla", ward: "Ward 162 (Kurla)" },
    { landmark: "Outside Andheri East Metro Station, Kurla Rd", ward: "Ward 73 (Andheri East)" }
  ],
  "Hyderabad": [
    { landmark: "Govt Primary School Road, Gachibowli", ward: "Ward 104 (Gachibowli)" },
    { landmark: "Beside Image Gardens Main Gate, Madhapur", ward: "Ward 103 (Madhapur)" },
    { landmark: "Near Charminar East Arch, Pathargatti", ward: "Ward 45 (Charminar)" },
    { landmark: "Near JNTU Metro Pillar 22, KPHB", ward: "Ward 114 (Kukatpally)" }
  ],
  "Chennai": [
    { landmark: "Near T-Nagar Ranganathan Street Entrance", ward: "Ward 117 (T-Nagar)" },
    { landmark: "Beside Marina Beach Light House Road, Mylapore", ward: "Ward 124 (Mylapore)" },
    { landmark: "Opposite Adyar Flyover, LB Road", ward: "Ward 171 (Adyar)" }
  ]
};

export const DEFAULT_CITY = "Bengaluru";

export async function getCurrentLocation(preferredCity?: string): Promise<GeoLocationDetails> {
  return new Promise((resolve) => {
    let fallbackResolved = false;

    const fetchIpFallback = async () => {
      try {
        const response = await fetch("https://ipapi.co/json/", {
          headers: { "Accept": "application/json" }
        });
        if (response.ok) {
          const data = await response.json();
          if (data && data.city) {
            const availableCities = Object.keys(INDIAN_CITY_PRESETS);
            const matchedCity = availableCities.find(
              (c) => c.toLowerCase() === data.city.toLowerCase()
            ) || data.city;

            const ward = data.org || data.asn || "Auto-detected IP Ward";
            const landmark = data.region ? `Near ${data.city}, ${data.region}` : `Near ${data.city}`;
            
            if (!fallbackResolved) {
              fallbackResolved = true;
              resolve({
                landmark: landmark,
                city: matchedCity,
                ward: ward,
                latitude: data.latitude,
                longitude: data.longitude
              });
              return true;
            }
          }
        }
      } catch (err) {
        console.warn("IP-based geolocation fallback failed:", err);
      }
      return false;
    };

    if (!navigator.geolocation) {
      fetchIpFallback().then((success) => {
        if (!success && !fallbackResolved) {
          fallbackResolved = true;
          resolve(getRandomPreset(preferredCity));
        }
      });
      return;
    }

    // Set a moderate timeout for browser GPS to avoid hanging in sandboxed frames
    const gpsTimeout = setTimeout(() => {
      if (!fallbackResolved) {
        console.warn("GPS request timed out. Trying IP-based fallback...");
        fetchIpFallback().then((success) => {
          if (!success && !fallbackResolved) {
            fallbackResolved = true;
            resolve(getRandomPreset(preferredCity));
          }
        });
      }
    }, 4000);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        clearTimeout(gpsTimeout);
        if (fallbackResolved) return;

        const { latitude, longitude } = position.coords;
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`,
            {
              headers: {
                "Accept-Language": "en",
                "User-Agent": "FlagUp-Civic-App"
              }
            }
          );
          if (response.ok) {
            const data = await response.json();
            const address = data.address || {};
            const city = address.city || address.town || address.village || address.suburb || "Bengaluru";
            const ward = address.suburb || address.neighbourhood || address.residential || "Auto-detected Ward";
            const road = address.road || "";
            const landmark = road ? `${road}, near ${ward}` : `${ward}, ${city}`;
            
            fallbackResolved = true;
            resolve({
              landmark: landmark,
              city: city,
              ward: ward,
              latitude,
              longitude
            });
            return;
          }
        } catch (err) {
          console.warn("Nominatim reverse geocoding failed", err);
        }
        
        fallbackResolved = true;
        resolve({
          landmark: "Detected location near GPS coord",
          city: preferredCity || "Bengaluru",
          ward: "Auto-detected GPS",
          latitude,
          longitude
        });
      },
      (err) => {
        clearTimeout(gpsTimeout);
        console.warn("Geolocation permission error or timeout", err);
        if (!fallbackResolved) {
          fetchIpFallback().then((success) => {
            if (!success && !fallbackResolved) {
              fallbackResolved = true;
              resolve(getRandomPreset(preferredCity));
            }
          });
        }
      },
      { timeout: 4000, enableHighAccuracy: true }
    );
  });
}

function getRandomPreset(preferredCity?: string): GeoLocationDetails {
  const cities = Object.keys(INDIAN_CITY_PRESETS);
  const selectedCity = preferredCity && cities.includes(preferredCity) ? preferredCity : DEFAULT_CITY;
  const presets = INDIAN_CITY_PRESETS[selectedCity];
  const randomPreset = presets[Math.floor(Math.random() * presets.length)];
  return {
    city: selectedCity,
    landmark: randomPreset.landmark,
    ward: randomPreset.ward
  };
}
