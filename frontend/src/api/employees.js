import client from "./client";

export const getEmployees = () => client.get("/emp/employees").then((r) => r.data);

// Calls the BACKEND search API. The list is never filtered in the browser
export const searchEmployees = (params) => client.get("/emp/employees/search", { params }).then((r) => r.data);

export const getEmployee = (id) => client.get(`/emp/employees/${id}`).then((r) => r.data);

// formData is a FormData object so a picture can be sent (multipart/form-data)
export const createEmployee = (formData) => client.post("/emp/employees", formData).then((r) => r.data);
export const updateEmployee = (id, formData) => client.put(`/emp/employees/${id}`, formData).then((r) => r.data);

export const deleteEmployee = (id) => client.delete("/emp/employees", { params: { eid: id } });