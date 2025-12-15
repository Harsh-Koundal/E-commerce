import React, { useState, useEffect } from "react";
import { Plus, Search, Filter, Eye, Edit, Trash2, X, Clock } from "lucide-react";
import api from "@/lib/api";

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [showLogs, setShowLogs] = useState(false);
  const [logs, setLogs] = useState([]);
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("");

  const [showEditForm, setShowEditForm] = useState(false);
  const [editFormData, setEditFormData] = useState({
    _id: "",
    fullName: "",
    email: "",
    mobile: "",
    role: "employee",
  });

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    mobile: "",
    password: "",
    role: "employee",
    status: "Active",
  });

  // Search and Filtered Users
  const filteredUsers = users.filter((u) => {
    const matchSearch =
      u.fullName?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase()) ||
      u.mobile?.toLowerCase().includes(search.toLowerCase());

    const matchRole =
      filterRole === "" ||
      filterRole === (u.role || (u.isAdmin ? "admin" : "employee"));

    return matchSearch && matchRole;
  });

  //  Fetch Users
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/operation/users`);
      setUsers(res.data?.data?.users || []);
    } catch (error) {
      console.error("Error fetching users:", error.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Add, Edit, Delete, View Logs
  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const addUser = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post("/admin/operation/users", formData);
      const newUser = res.data?.data?.user;

      if (newUser) {
        setUsers((prev) => [...prev, newUser]);
      } else {
        await fetchUsers();
      }

      setFormData({
        name: "",
        email: "",
        mobile: "",
        password: "",
        role: "employee",
        status: "Active",
      });
      setShowForm(false);
    } catch (error) {
      console.error("Error creating user:", error.response?.data || error.message);
    }
  };

  // Edit User
  const editUser = async (userId, payload) => {
    try {
      await api.put(`/admin/operation/users/${userId}`, payload);
      setUsers((prev) =>
        prev.map((u) =>
          u._id === userId
            ? {
              ...u,
              fullName: payload.fullName ?? u.fullName,
              email: payload.email ?? u.email,
              mobile: payload.mobile ?? u.mobile,
              role: payload.role ?? u.role,
              isAdmin: payload.role === "admin" ? true : false,
            }
            : u
        )
      );
    } catch (error) {
      console.error("Error editing user:", error.response?.data || error.message);
    }
  };

  // Delete User
  const deleteUser = async (userId) => {
    try {
      await api.delete(`/admin/operation/users/${userId}`);
      setUsers((prev) => prev.filter((u) => u._id !== userId));
    } catch (error) {
      console.error("Error deleting user:", error.response?.data || error.message);
    }
  };

  // View User Logs
  const viewUserLogs = async (userId) => {
    try {
      const res = await api.get(`/admin/user-logs/${userId}`);
      const orders = res.data?.data?.orders || [];
      setLogs(orders);
      setShowLogs(true);
    } catch (error) {
      console.error("Error fetching user logs:", error.response?.data || error.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <h2 className="text-2xl font-bold">User Management</h2>
        <button
          onClick={() => setShowForm(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          Add User
        </button>
      </div>

      {/* Modals */}
      {showForm && (
        <Adduser
          addUser={addUser}
          setShowForm={setShowForm}
          formData={formData}
          handleChange={handleChange}
        />
      )}

      {showLogs && <UserLogsModal logs={logs} setShowLogs={setShowLogs} />}

      {showEditForm && (
        <EditUserModal
          editUser={editUser}
          editFormData={editFormData}
          setEditFormData={setEditFormData}
          setShowEditForm={setShowEditForm}
        />
      )}

      {/* Users table */}
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="p-6 border-b">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search users..."
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div className="relative">
              <select
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value)}
                className="block w-full px-4 py-2 border rounded-lg bg-white cursor-pointer"
              >
                <option value="">All Users</option>
                <option value="employee">Employee Only</option>
                <option value="admin">Admin Only</option>
              </select>
            </div>


          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <p className="p-6 text-center text-gray-500">Loading users...</p>
          ) : (
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Mobile
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Role
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="bg-white divide-y divide-gray-200">
                {filteredUsers.length > 0 ? (
                  filteredUsers.map((user) => (
                    <tr key={user._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">{user.fullName}</td>
                      <td className="px-6 py-4">{user.email}</td>
                      <td className="px-6 py-4">{user.mobile}</td>
                      <td className="px-6 py-4">
                        {user.role || (user.isAdmin ? "admin" : "employee")}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${user.status === "Active"
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                            }`}
                        >
                          {user.status || "Active"}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            className="text-blue-600 hover:text-blue-900"
                            onClick={() => viewUserLogs(user._id)}
                          >
                            <Eye className="h-4 w-4" />
                          </button>

                          <button
                            className="text-green-600 hover:text-green-900"
                            onClick={() => {
                              setEditFormData({
                                _id: user._id,
                                fullName: user.fullName,
                                email: user.email,
                                mobile: user.mobile,
                                role: user.role || (user.isAdmin ? "admin" : "employee"),
                              });
                              setShowEditForm(true);
                            }}
                          >
                            <Edit className="h-4 w-4" />
                          </button>

                          <button
                            className="text-red-600 hover:text-red-900"
                            onClick={() => deleteUser(user._id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="px-6 py-4 text-center text-gray-500">
                      No users found
                    </td>
                  </tr>
                )}
              </tbody>

            </table>
          )}
        </div>
      </div>
    </div>
  );
}


const Adduser = ({ addUser, setShowForm, formData, handleChange }) => {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-semibold">Add New Employee</h3>
          <button onClick={() => setShowForm(false)}>
            <X className="h-5 w-5 text-gray-600" />
          </button>
        </div>

        <form onSubmit={addUser} className="space-y-4">
          <input
            type="text"
            name="name"
            placeholder="Full Name"
            value={formData.name}
            onChange={handleChange}
            className="w-full border px-3 py-2 rounded"
            required
          />
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            className="w-full border px-3 py-2 rounded"
            required
          />
          <input
            type="text"
            name="mobile"
            placeholder="Mobile Number"
            value={formData.mobile}
            onChange={handleChange}
            className="w-full border px-3 py-2 rounded"
            required
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            className="w-full border px-3 py-2 rounded"
            required
          />
          <select
            name="role"
            value={formData.role}
            onChange={handleChange}
            className="w-full border px-3 py-2 rounded"
          >
            <option value="employee">Employee</option>
            <option value="admin">Admin</option>
          </select>
          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="w-full border px-3 py-2 rounded"
          >
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>

          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded w-full"
          >
            Save User
          </button>
        </form>
      </div>
    </div>
  );
};


const UserLogsModal = ({ logs, setShowLogs }) => {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-2xl max-h-[80vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-semibold">Employee Activity Logs</h3>
          <button onClick={() => setShowLogs(false)}>
            <X className="h-5 w-5 text-gray-600" />
          </button>
        </div>

        {/* Timeline */}
        {logs.length > 0 ? (
          <div className="relative border-l border-gray-300 pl-6">
            {logs.map((log, index) => (
              <div key={log._id || index} className="mb-6 relative">
                <span className="absolute -left-3 top-1.5 w-3 h-3 bg-blue-600 rounded-full border border-white"></span>

                <div className="bg-gray-50 p-4 rounded-lg shadow-sm">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-gray-800">
                      Order #{log._id}
                    </p>
                    <div className="flex items-center text-gray-500 text-xs">
                      <Clock className="h-3 w-3 mr-1" />
                      {log.createdAt
                        ? new Date(log.createdAt).toLocaleString()
                        : "N/A"}
                    </div>
                  </div>
                  <p className="text-gray-600 mt-2 text-sm">
                    Status: {log.status || "N/A"}
                  </p>
                  {log.totalAmount && (
                    <p className="text-gray-600 text-sm">
                      Amount: ₹{log.totalAmount}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center">
            No logs found for this employee.
          </p>
        )}
      </div>
    </div>
  );
};


const EditUserModal = ({
  editUser,
  editFormData,
  setEditFormData,
  setShowEditForm,
}) => {
  const handleChange = (e) => {
    setEditFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      fullName: editFormData.fullName,
      email: editFormData.email,
      mobile: editFormData.mobile,
      role: editFormData.role,
    };

    await editUser(editFormData._id, payload);
    setShowEditForm(false);
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-semibold">Edit User</h3>
          <button onClick={() => setShowEditForm(false)}>
            <X className="h-5 w-5 text-gray-600" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            name="fullName"
            placeholder="Full Name"
            value={editFormData.fullName}
            onChange={handleChange}
            className="w-full border px-3 py-2 rounded"
            required
          />

          <input
            type="email"
            name="email"
            placeholder="Email"
            value={editFormData.email}
            onChange={handleChange}
            className="w-full border px-3 py-2 rounded"
            required
          />

          <input
            type="text"
            name="mobile"
            placeholder="Mobile Number"
            value={editFormData.mobile}
            onChange={handleChange}
            className="w-full border px-3 py-2 rounded"
            required
          />

          <select
            name="role"
            value={editFormData.role}
            onChange={handleChange}
            className="w-full border px-3 py-2 rounded"
          >
            <option value="employee">Employee</option>
            <option value="admin">Admin</option>
          </select>

          <button
            type="submit"
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded w-full"
          >
            Update User
          </button>
        </form>
      </div>
    </div>
  );
};
