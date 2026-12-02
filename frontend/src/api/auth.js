import client from "./client";

export const signup = (data) => client.post("/user/signup", data).then((r) => r.data);
export const login = (data) => client.post("/user/login", data).then((r) => r.data);