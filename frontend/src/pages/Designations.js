import { useEffect,useState } from "react";
import axios from "axios";

export default function Designations(){

  const [data,setData]=useState([]);
  const [form,setForm]=useState({
    title:"",
    description:""
  });
  const [editId,setEditId]=useState(null);


  // Load
  const loadData=()=>{
    axios.get("http://localhost:5000/api/designations")
      .then(res=>setData(res.data))
      .catch(err => console.log("Error loading designations:", err));
  };

  useEffect(()=>{ loadData(); },[]);


  // Change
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
        `http://localhost:5000/api/designations/${editId}`,
        form
      ).then(()=>{
        setEditId(null);
        setForm({
          title:"",
          description:""
        });
        loadData();
      });

    }else{
      axios.post(
        "http://localhost:5000/api/designations",
        form
      ).then(()=>{
        setForm({
          title:"",
          description:""
        });
        loadData();
      });
    }
  };


  // Edit
  const handleEdit=d=>{
    setForm(d);
    setEditId(d.id);
  };


  // Delete
  const handleDelete=id=>{
    axios.delete(
      `http://localhost:5000/api/designations/${id}`
    ).then(()=>loadData());
  };


  return(
    <div className="container">

      <h2>Designations</h2>

      {/* Form */}
      <div className="card">
        <form onSubmit={handleSubmit}>

          <input
            name="title"
            placeholder="Title"
            value={form.title}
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
            <th>Title</th>
            <th>Description</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {data.map(d=>(
            <tr key={d.id}>
              <td>{d.id}</td>
              <td>{d.title}</td>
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
