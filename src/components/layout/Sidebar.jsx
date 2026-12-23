import { NavLink } from "react-router"

export default function Sidebar() {
    return (
        <aside className="sidebar">
            <div className="logo">
                <h2>Work <span>Space</span></h2>
            </div>
            <div className="menu">
                <NavLink to="/">
                    <span>User</span>
                </NavLink>
                <NavLink to="/admin">
                    <span>Admin</span>
                </NavLink>
            </div>
        </aside>
    )
}
