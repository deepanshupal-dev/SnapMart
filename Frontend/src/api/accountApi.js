import api from "./axios";


export const registerUser = (data) => {
    return api.post("register/", data);
};

export const loginUser = (data) => {
    return api.post("login/", data);
};

export const getProfile = () => {
    return api.get("profile/");
};


export const updateProfile = (data) => {
    return api.patch("profile/", data, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
};

export const changePassword = (data, token) => {
    return api.put("change-password/", data, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};

export const forgetPassword = (data) => {
    return api.post("forget-password/", data);
};

export const resetPassword = (uid, token, data) => {
    return api.post(`reset-password/${uid}/${token}/`, data);
};





export const getAddresses = () => {
    return api.get("addresses/");
};

export const addAddress = (data) => {
    return api.post("addresses/", data);
};

export const getAddress = (id) => {
    return api.get(`addresses/${id}/`);
};

export const updateAddress = (id, data) => {
    return api.patch(`addresses/${id}/`, data);
};

export const deleteAddress = (id) => {
    return api.delete(`addresses/${id}/`);
};

export const setDefaultAddress = (id) => {
    return api.patch(`addresses/${id}/`, {
        is_default: true,
    });
};