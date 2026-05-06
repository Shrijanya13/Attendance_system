import { useEffect,useState } from "react";
import axios from "axios";

export default function Departments(){

  const [data,setData]=useState([]);
  const [form,setForm]=useState({
    name:"",
    description:""
  });
  const [editId,setEditId]=useState(null);


  // Fetch
  const loadData=()=>{
    axios.get("http://localhost:5000/api/departments")
      .then(res=>setData(res.data))
      .catch(err => console.log("Error loading departments:", err));
  };

  useEffect(()=>{ loadData(); },[]);


  // Input change
  const handleChange=e=>{
    setForm({
      ...form,
      [e.target.name]:e.target.value
    });
  };


  // Submit
  const handleSubmit = (e) => {
    e.preventDefault();
  
    if(editId){
        axios.put(
          `http://localhost:5000/api/departments/${editId}`,
          form
        )
        .then(()=>{
          setEditId(null);
          setForm({name:"",description:""});
          loadData();
        })
        .catch(err => {
          console.error("Update Error:", err);
        });
      
      }
      
      else {
        axios.post(
          "http://localhost:5000/api/departments",
          form
        )
        .then(()=>{
          setForm({name:"",description:""});
          loadData();
        })
        .catch(err=>{
          console.error("Add Error:", err);
        });
      }
    };
  


  // Edit
  const handleEdit = (d) => {
    setForm({
      name: d.name,
      description: d.description
    });
    setEditId(d.id);
  };
  


  // Delete
  const handleDelete = id => {
    axios.delete(
      `http://localhost:5000/api/departments/${id}`
    )
    .then(() => loadData())
    .catch(err => {
      console.error("Delete Error:", err);
    });
  };
  
  


  return(
    <div className="container">

      <h2>Departments</h2>

      {/* Form */}
      <div className="card">
        <form onSubmit={handleSubmit}>

          <input
            name="name"
            placeholder="Department Name"
            value={form.name}
            onChange={handleChange}
            required
          />

          <input
            name="description"
            placeholder="Description"
            value={form.description}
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
            <th>Description</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {data.map(d=>(
            <tr key={d.id}>
              <td>{d.id}</td>
              <td>{d.name}</td>
              <td>{d.description}</td>
              <td>

                <button
                  onClick={()=>handleEdit(d)}>
                  Edit
                </button>

                <button
                  onClick={()=>handleDelete(d.id)}>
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
