import { useEffect,useState } from "react";
import axios from "axios";

export default function Employees(){

  const [data,setData]=useState([]);
  const [departments,setDepartments]=useState([]);

  const [form,setForm]=useState({
    name:"",
    email:"",
    mobile:"",
    department_id:"",
    designation:""
  });

  const [editId,setEditId]=useState(null);


  // Load employees
  const loadEmployees=()=>{
    axios.get("http://localhost:5000/api/employees")
      .then(res=>setData(res.data))
      .catch(err => console.log("Error loading employees:", err));
  };

  // Load departments dropdown
  const loadDepartments=()=>{
    axios.get("http://localhost:5000/api/departments")
      .then(res=>setDepartments(res.data))
      .catch(err => console.log("Error loading departments:", err));
  };

  useEffect(()=>{
    loadEmployees();
    loadDepartments();
  },[]);


  // Input change
  const handleChange=e=>{
    setForm({
      ...form,
      [e.target.name]:e.target.value
    });
  };


  // Submit
  const handleSubmit=e=>{
    e.preventDefault();

    if(editId){
        axios.put(
            `http://localhost:5000/api/employees/${editId}`,
            form
          )
          .then(()=>{
            setEditId(null);
            setForm({
              name:"",
              email:"",
              mobile:"",
              department_id:"",
              designation:""
            });
            loadEmployees();
          })
          .catch(err=>{
            console.error("Update Error:",err);
          });
          

    }else{
      axios.post(
        "http://localhost:5000/api/employees",
        form
      ).then(()=>{
        setForm({
          name:"",
          email:"",
          mobile:"",
          department_id:"",
          designation:""
        });
        loadEmployees();
      });
    }
  };


  // Edit
  const handleEdit=e=>{
    setForm(e);
    setEditId(e.id);
  };


  // Delete
  const handleDelete=id=>{
    axios.delete(
        `http://localhost:5000/api/employees/${id}`
      )
      .then(()=>loadEmployees())
      .catch(err=>{
        console.error("Delete Error:",err);
      });
      
  };


  return(
    <div className="container">

      <h2>Employees</h2>

      {/* Form */}
      <div className="card">
        <form onSubmit={handleSubmit}>

          <input
            name="name"
            placeholder="Name"
            value={form.name}
            onChange={handleChange}
            required
          />

          <input
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
          />

          <input
            name="mobile"
            placeholder="Mobile"
            value={form.mobile}
            onChange={handleChange}
          />

          {/* Department Dropdown */}
          <select
            name="department_id"
            value={form.department_id}
            onChange={handleChange}
            required
          >
            <option value="">
              Select Department
            </option>

            {departments.map(d=>(
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <input
            name="designation"
            placeholder="Designation"
            value={form.designation}
            onChange={handleChange}
          />

          <button>
            {editId ? "Update" : "Add"}
          </button>

        </form>
      </div>


      {/* Table */}
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Mobile</th>
            <th>Department</th>
            <th>Designation</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {data.map(e=>(
            <tr key={e.id}>
              <td>{e.id}</td>
              <td>{e.name}</td>
              <td>{e.email}</td>
              <td>{e.mobile}</td>
              <td>{e.department}</td>
              <td>{e.designation}</td>

              <td>
                <button
                  onClick={()=>handleEdit(e)}>
                  Edit
                </button>

                <button
                  onClick={()=>handleDelete(e.id)}>
                  Delete
                </button>
              </td>

            </tr>
          ))}
        </tbody>
      </table>

    </div>
  );
}
