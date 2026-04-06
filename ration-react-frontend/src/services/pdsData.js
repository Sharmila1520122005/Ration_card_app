export const getSharedData = () => {
    const data = localStorage.getItem('pds_shared_db');
    if(!data) {
        const initial = {
            stock: [
                { id: 'rice', item: 'Rice (அரிசி)', available: 450, price: '₹12/Kg' },
                { id: 'wheat', item: 'Wheat (கோதுமை)', available: 150, price: 'Free' },
                { id: 'sugar', item: 'Sugar (சர்க்கரை)', available: 80, price: '₹25/Kg' }
            ],
            shopInfo: {
                status: 'OPEN',
                openTime: '09:00',
                closeTime: '18:00',
                uploadDate: '2026-04-06',
                location: 'Anna Nagar East, Chennai'
            },
            bookings: []
        };
        localStorage.setItem('pds_shared_db', JSON.stringify(initial));
        return initial;
    }
    return JSON.parse(data);
};

export const fetchPDSDashboard = async () => {
    return getSharedData();
};

export const syncShopInfo = async (info) => {
    const data = getSharedData();
    const updated = { ...data, shopInfo: info };
    localStorage.setItem('pds_shared_db', JSON.stringify(updated));
};

export const createBackendBooking = async (bookingData) => {
    // Legacy support for mock
};

export const broadcastNotification = (msg) => {
  const broadcastData = { type: "System", message: msg, timestamp: Date.now() };
  localStorage.setItem('pds_broadcast', JSON.stringify(broadcastData));
};
