// ===== SAMPLE DATASET FOR TRIP PLANNER =====

const SAMPLE_DATA = {
    cities: ['Delhi', 'Jaipur', 'Manali'],
    
    // Tourist places data
    touristPlaces: {
        Delhi: [
            {
                id: 'delhi_1',
                name: 'Red Fort',
                type:'tourist',
                category: 'history',
                tags: ['history', 'architecture', 'unesco'],
                lat: 28.6562,
                lng: 77.2410,
                estimated_cost: 100,
                estimated_time: 180,
                description: 'Historic fort and UNESCO World Heritage Site',
                rating: 4.5,
                opening_hours: '9:30 AM - 4:30 PM'
            },
            {
                id: 'delhi_2',
                name: 'India Gate',
                category: 'history',
                tags: ['history', 'memorial', 'landmark'],
                lat: 28.6129,
                lng: 77.2295,
                estimated_cost: 0,
                estimated_time: 90,
                description: 'War memorial and national monument',
                rating: 4.3,
                opening_hours: 'Open 24 hours'
            },
            {
                id: 'delhi_3',
                name: 'Lotus Temple',
                category: 'nature',
                tags: ['architecture', 'peace', 'garden'],
                lat: 28.5535,
                lng: 77.2588,
                estimated_cost: 0,
                estimated_time: 120,
                description: 'Baháʼí House of Worship shaped like a lotus',
                rating: 4.6,
                opening_hours: '9:00 AM - 5:30 PM'
            },
            {
                id: 'delhi_4',
                name: 'Chandni Chowk',
                category: 'shopping',
                tags: ['shopping', 'food', 'market'],
                lat: 28.6562,
                lng: 77.2307,
                estimated_cost: 200,
                estimated_time: 150,
                description: 'Historic market and food street',
                rating: 4.4,
                opening_hours: '10:00 AM - 9:00 PM'
            },
            {
                id: 'delhi_5',
                name: 'Hauz Khas Village',
                category: 'food',
                tags: ['food', 'nightlife', 'history'],
                lat: 28.5545,
                lng: 77.1952,
                estimated_cost: 300,
                estimated_time: 180,
                description: 'Historic village with restaurants and bars',
                rating: 4.5,
                opening_hours: '11:00 AM - 11:30 PM'
            },
            {
                id: 'delhi_6',
                name: 'Qutub Minar',
                category: 'history',
                tags: ['history', 'unesco', 'architecture'],
                lat: 28.5245,
                lng: 77.1855,
                estimated_cost: 80,
                estimated_time: 120,
                description: 'UNESCO World Heritage Site and minaret',
                rating: 4.4,
                opening_hours: '7:00 AM - 5:00 PM'
            }
        ],
        
        Jaipur: [
            {
                id: 'jaipur_1',
                name: 'Amber Fort',
                category: 'history',
                tags: ['history', 'fort', 'architecture'],
                lat: 26.9855,
                lng: 75.8513,
                estimated_cost: 150,
                estimated_time: 180,
                description: 'Magnificent fort with palaces and temples',
                rating: 4.7,
                opening_hours: '8:00 AM - 5:30 PM'
            },
            {
                id: 'jaipur_2',
                name: 'Hawa Mahal',
                category: 'history',
                tags: ['architecture', 'palace', 'landmark'],
                lat: 26.9239,
                lng: 75.8267,
                estimated_cost: 50,
                estimated_time: 60,
                description: 'Palace of Winds with unique architecture',
                rating: 4.3,
                opening_hours: '9:00 AM - 4:30 PM'
            },
            {
                id: 'jaipur_3',
                name: 'City Palace',
                category: 'history',
                tags: ['palace', 'museum', 'architecture'],
                lat: 26.9258,
                lng: 75.8237,
                estimated_cost: 200,
                estimated_time: 150,
                description: 'Royal palace complex and museum',
                rating: 4.5,
                opening_hours: '9:30 AM - 5:00 PM'
            },
            {
                id: 'jaipur_4',
                name: 'Jal Mahal',
                category: 'nature',
                tags: ['lake', 'palace', 'photography'],
                lat: 26.9532,
                lng: 75.8466,
                estimated_cost: 0,
                estimated_time: 45,
                description: 'Water palace in the middle of a lake',
                rating: 4.2,
                opening_hours: 'Open 24 hours'
            },
            {
                id: 'jaipur_5',
                name: 'Johari Bazaar',
                category: 'shopping',
                tags: ['shopping', 'jewelry', 'market'],
                lat: 26.9236,
                lng: 75.8215,
                estimated_cost: 500,
                estimated_time: 120,
                description: 'Famous jewelry market',
                rating: 4.4,
                opening_hours: '10:00 AM - 8:00 PM'
            }
        ],
        
        Manali: [
            {
                id: 'manali_1',
                name: 'Solang Valley',
                category: 'adventure',
                tags: ['adventure', 'snow', 'paragliding'],
                lat: 32.3438,
                lng: 77.1614,
                estimated_cost: 500,
                estimated_time: 240,
                description: 'Adventure sports and scenic valley',
                rating: 4.6,
                opening_hours: '8:00 AM - 5:00 PM'
            },
            {
                id: 'manali_2',
                name: 'Hadimba Temple',
                category: 'nature',
                tags: ['temple', 'forest', 'architecture'],
                lat: 32.2573,
                lng: 77.1897,
                estimated_cost: 0,
                estimated_time: 90,
                description: 'Ancient temple surrounded by cedar forest',
                rating: 4.3,
                opening_hours: '8:00 AM - 6:00 PM'
            },
            {
                id: 'manali_3',
                name: 'Rohtang Pass',
                category: 'adventure',
                tags: ['mountain', 'snow', 'scenic'],
                lat: 32.3737,
                lng: 77.2427,
                estimated_cost: 300,
                estimated_time: 360,
                description: 'High mountain pass with stunning views',
                rating: 4.7,
                opening_hours: '6:00 AM - 4:00 PM'
            },
            {
                id: 'manali_4',
                name: 'Old Manali',
                category: 'food',
                tags: ['cafes', 'shopping', 'hippie'],
                lat: 32.2729,
                lng: 77.1739,
                estimated_cost: 200,
                estimated_time: 180,
                description: 'Charming area with cafes and shops',
                rating: 4.4,
                opening_hours: '10:00 AM - 10:00 PM'
            },
            {
                id: 'manali_5',
                name: 'Beas River',
                category: 'nature',
                tags: ['river', 'walking', 'photography'],
                lat: 32.2654,
                lng: 77.1643,
                estimated_cost: 0,
                estimated_time: 60,
                description: 'Scenic river walk and picnic spots',
                rating: 4.2,
                opening_hours: 'Open 24 hours'
            }
        ]
    },
    
    // Hotels data
    hotels: {
        Delhi: [
            {
                id: 'delhi_hotel_1',
                name: 'Zostel Delhi',
                type: 'hotel',
                price_per_night: 800,
                lat: 28.6328,
                lng: 77.2197,
                rating: 4.2,
                type: 'hostel',
                amenities: ['WiFi', 'Common Room', 'Breakfast']
            },
            {
                id: 'delhi_hotel_2',
                name: 'Bloomrooms Hotel',
                type: 'hotel',
                price_per_night: 2000,
                lat: 28.5466,
                lng: 77.2713,
                rating: 4.0,
                type: 'hotel',
                amenities: ['WiFi', 'AC', 'Restaurant']
            }
        ],
        Jaipur: [
            {
                id: 'jaipur_hotel_1',
                name: 'Moustache Hostel Jaipur',
                price_per_night: 700,
                type: 'hotel',
                lat: 26.9124,
                lng: 75.7873,
                rating: 4.3,
                type: 'hostel',
                amenities: ['WiFi', 'Terrace', 'Events']
            },
            {
                id: 'jaipur_hotel_2',
                name: 'Hotel Pearl Palace',
                price_per_night: 1800,
                type: 'hotel',
                lat: 26.9236,
                lng: 75.8215,
                rating: 4.1,
                type: 'hotel',
                amenities: ['WiFi', 'AC', 'Rooftop']
            }
        ],
        Manali: [
            {
                id: 'manali_hotel_1',
                name: 'Hosteller Manali',
                price_per_night: 600,
                type: 'hotel',
                lat: 32.2396,
                lng: 77.1887,
                rating: 4.4,
                type: 'hostel',
                amenities: ['WiFi', 'Bonfire', 'Mountain View']
            },
            {
                id: 'manali_hotel_2',
                name: 'Johnson Lodge',
                type: 'hotel',
                price_per_night: 1500,
                lat: 32.2573,
                lng: 77.1749,
                rating: 4.0,
                type: 'hotel',
                amenities: ['WiFi', 'Heating', 'Garden']
            }
        ]
    },
    
    // Restaurants data
    restaurants: {
        Delhi: [
            {
                id: 'delhi_rest_1',
                type: 'restaurant',
                name: 'Paranthe Wali Gali',
                avg_cost: 200,
                lat: 28.6562,
                lng: 77.2307,
                cuisine: 'North Indian',
                rating: 4.5,
                tags: ['street_food', 'vegetarian']
            },
            {
                id: 'delhi_rest_2',
                name: 'Indian Accent',
                type: 'restaurant',
                avg_cost: 3000,
                lat: 28.5990,
                lng: 77.2126,
                cuisine: 'Modern Indian',
                rating: 4.8,
                tags: ['fine_dining', 'award_winning']
            }
        ],
        Jaipur: [
            {
                id: 'jaipur_rest_1',
                name: 'Laxmi Mishthan Bhandar',
                type: 'restaurant',
                avg_cost: 300,
                lat: 26.9124,
                lng: 75.7873,
                cuisine: 'Rajasthani',
                rating: 4.4,
                tags: ['sweets', 'traditional']
            },
            {
                id: 'jaipur_rest_2',
                name: 'Spice Court',
                type: 'restaurant',
                avg_cost: 800,
                lat: 26.9236,
                lng: 75.8215,
                cuisine: 'Multi-cuisine',
                rating: 4.2,
                tags: ['rooftop', 'live_music']
            }
        ],
        Manali: [
            {
                id: 'manali_rest_1',
                name: 'Cafe 1947',
                type: 'restaurant',
                avg_cost: 400,
                lat: 32.2729,
                lng: 77.1739,
                cuisine: 'Continental',
                rating: 4.6,
                tags: ['cafe', 'live_music']
            },
            {
                id: 'manali_rest_2',
                name: 'Dylan\'s Toasted & Roasted',
                type: 'restaurant',
                avg_cost: 350,
                lat: 32.2396,
                lng: 77.1887,
                cuisine: 'Cafe',
                rating: 4.5,
                tags: ['coffee', 'breakfast']
            }
        ]
    },
    
    // Partner stores for redemption
    partnerStores: {
        Delhi: [
            {
                id: 'delhi_store_1',
                name: 'FabIndia - Connaught Place',
                category: 'shopping',
                lat: 28.6315,
                lng: 77.2167,
                offers: ['Clothing', 'Home Decor'],
                rating: 4.3
            },
            {
                id: 'delhi_store_2',
                name: 'Wenger\'s Bakery',
                category: 'food',
                lat: 28.6328,
                lng: 77.2197,
                offers: ['Pastries', 'Coffee'],
                rating: 4.5
            },
            {
                id: 'delhi_store_3',
                name: 'Oxford Bookstore',
                category: 'shopping',
                lat: 28.6304,
                lng: 77.2177,
                offers: ['Books', 'Stationery'],
                rating: 4.4
            }
        ],
        Jaipur: [
            {
                id: 'jaipur_store_1',
                name: 'Anokhi Cafe',
                category: 'food',
                lat: 26.9124,
                lng: 75.7873,
                offers: ['Organic Food', 'Coffee'],
                rating: 4.6
            },
            {
                id: 'jaipur_store_2',
                name: 'Gem Palace',
                category: 'shopping',
                lat: 26.9236,
                lng: 75.8215,
                offers: ['Jewelry', 'Gifts'],
                rating: 4.7
            }
        ],
        Manali: [
            {
                id: 'manali_store_1',
                name: 'Himachal Craft Shop',
                category: 'shopping',
                lat: 32.2573,
                lng: 77.1749,
                offers: ['Handicrafts', 'Woolens'],
                rating: 4.3
            },
            {
                id: 'manali_store_2',
                name: 'Johnson Cafe',
                category: 'food',
                lat: 32.2573,
                lng: 77.1750,
                offers: ['Bakery', 'Coffee'],
                rating: 4.4
            }
        ]
    }
};

// Data access functions
class DataService {
    static getCityData(city) {
        return {
            touristPlaces: SAMPLE_DATA.touristPlaces[city] || [],
            hotels: SAMPLE_DATA.hotels[city] || [],
            restaurants: SAMPLE_DATA.restaurants[city] || [],
            partnerStores: SAMPLE_DATA.partnerStores[city] || []
        };
    }

    static getAllPlacesInCity(city) {
        const cityData = this.getCityData(city);
        return [
            ...cityData.touristPlaces,
            ...cityData.hotels.map(h => ({ ...h, type: 'hotel' })),
            ...cityData.restaurants.map(r => ({ ...r, type: 'restaurant' }))
        ];
    }

    static filterPlacesByCategory(places, preferences) {
        if (!preferences || preferences.length === 0) return places;
        
        return places.filter(place => {
            // For tourist places
            if (place.category && preferences.includes(place.category)) {
                return true;
            }
            // For hotels and restaurants
            if (place.type === 'hotel' && preferences.includes('nature')) {
                return true;
            }
            if (place.type === 'restaurant' && preferences.includes('food')) {
                return true;
            }
            return false;
        });
    }

    static getNearbyPlaces(lat, lng, radiusKm = 5, city = null) {
        const allPlaces = [];
        
        // Get places from all cities or specific city
        if (city) {
            allPlaces.push(...this.getAllPlacesInCity(city));
        } else {
            SAMPLE_DATA.cities.forEach(c => {
                allPlaces.push(...this.getAllPlacesInCity(c));
            });
        }

        // Calculate distance and filter
        return allPlaces.map(place => {
            const distance = DistanceCalculator.calculateDistance(lat, lng, place.lat, place.lng);
            return {
                ...place,
                distance: distance,
                distanceFormatted: DistanceCalculator.formatDistance(distance)
            };
        })
        .filter(place => place.distance <= radiusKm * 1000)
        .sort((a, b) => a.distance - b.distance);
    }

    static getPartnerStores(city) {
        return SAMPLE_DATA.partnerStores[city] || [];
    }
}

// Export for use in other modules
window.SAMPLE_DATA = SAMPLE_DATA;
window.DataService = DataService;