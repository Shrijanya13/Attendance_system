import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import "./masters.css";

export default function Masters() {
  

  // STATES
  const [activeTab, setActiveTab] = useState("department");
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });

  const [tableData, setTableData] = useState([]);

  // FETCH DATA
const fetchData = useCallback(async () => {
  try {
    const res = await axios.get(
      `http://localhost:5000/api/${activeTab}`
    );
    setTableData(res.data);
  } catch (err) {
    console.log("Fetch error:", err);
  }
}, [activeTab]);


// 🔹 Call function inside useEffect
useEffect(() => {
  fetchData();
}, [fetchData]);
  

  // 🔹 INPUT CHANGE
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // 🔹 ADD
  const handleAdd = async () => {
    try {
      await axios.post(
        `http://localhost:5000/api/${activeTab}`,
        formData
      );

      closeModal();
      fetchData();

    } catch (err) {
      console.log("Add Error:", err);
    }
  };

  // 🔹 EDIT CLICK
  const handleEdit = (item) => {
    setFormData({
      name: item.name,
      description: item.description,
    });

    setEditId(item.id);
    setShowModal(true);
  };

  // 🔹 UPDATE
  const handleUpdate = async () => {
    try {
      await axios.put(
        `http://localhost:5000/api/${activeTab}/${editId}`,
        formData
      );

      closeModal();
      fetchData();

    } catch (err) {
      console.log("Update Error:", err);
    }
  };

  // 🔹 DELETE
  const handleDelete = async (id) => {
    try {
      await axios.delete(
        `http://localhost:5000/api/${activeTab}/${id}`
      );

      fetchData();

    } catch (err) {
      console.log("Delete Error:", err);
    }
  };

  // 🔹 CLOSE MODAL
  const closeModal = () => {
    setShowModal(false);
    setEditId(null);
    setFormData({
      name: "",
      description: "",
    });
  };

  return (
    <div className="masters-container">

      {/* 🔹 TABS */}
      <div className="tabs">

        <button
          className={activeTab === "department" ? "active" : ""}
          onClick={() => setActiveTab("department")}
        >
          DEPARTMENT
        </button>

        <button
          className={activeTab === "section" ? "active" : ""}
          onClick={() => setActiveTab("section")}
        >
          SECTION
        </button>

      </div>

      {/* 🔹 CARD */}
      <div className="card">

        <div className="card-header">
          <h3>
            {activeTab === "department"
              ? "Departments"
              : "Sections"}
          </h3>

          <button
            className="add-btn"
            onClick={() => setShowModal(true)}
          >
            + ADD {activeTab.toUpperCase()}
          </button>
        </div>

        {/* 🔹 TABLE */}
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Description</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {tableData.map((item) => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td>{item.name}</td>
                <td>{item.description}</td>

                <td>
                  <button
                    onClick={() => handleEdit(item)}
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => handleDelete(item.id)}
                  >
                    Delete
                  </button>
                </td>

              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 🔹 MODAL */}
      {showModal && (
        <div className="modal">
          <div className="modal-content">

            <h3>
              {editId ? "Update" : "Add"} {activeTab}
            </h3>

            <input
              name="name"
              placeholder="Name"
              value={formData.name}
              onChange={handleChange}
            />

            <textarea
              name="description"
              placeholder="Description"
              value={formData.description}
              onChange={handleChange}
            />

            <div className="modal-actions">

              <button
                className="save"
                onClick={
                  editId
                    ? handleUpdate
                    : handleAdd
                }
              >
                {editId ? "UPDATE" : "ADD"}
              </button>

              <button
                className="cancel"
                onClick={closeModal}
              >
                CANCEL
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
