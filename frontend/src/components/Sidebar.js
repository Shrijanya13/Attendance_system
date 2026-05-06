import { Link, NavLink } from "react-router-dom";

export default function Sidebar(){
  return(
    <div className="sidebar">

      <h2 className="logo">EMS</h2>

      <ul>

        <li>
        <Link to="/dashboard">
  Dashboard
</Link>
        </li>

        <li>
        <Link to="/masters">Masters</Link>
        </li>

        <li>
        </li>

        <li>
        <NavLink to="/employees">
  Employees
</NavLink>

        </li>
        <li>
  <Link to="/designations">
    Designations
  </Link>
</li>


      </ul>

    </div>
  );
}
