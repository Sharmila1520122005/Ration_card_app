import axios from 'axios';

const API_URL = 'http://localhost:3000';

export const userLogin = async (username, password) => {
    const response = await axios.post(`${API_URL}/login`, { username, password });
    return response.data;
};

export const shopkeeperLogin = async (shopId, password) => {
    const response = await axios.post(`${API_URL}/shop/login`, { shopId, password });
    return response.data;
};

export const registerUser = async (userData) => {
    const response = await axios.post(`${API_URL}/register`, userData);
    return response.data;
};

export const registerShopkeeper = async (shopData) => {
    const response = await axios.post(`${API_URL}/shop/register`, shopData);
    return response.data;
};
