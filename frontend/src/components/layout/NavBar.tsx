import { Link } from 'react-router-dom';
import "./NavBar.css"

export default function NavBar() {
    return (
        <nav className="navbar">
            <div className="navbar-container">
                <Link to="/events" className="navbar-brand">EventPlanner</Link>
                <ul className="navbar-links">
                    <li className="nav-item"><Link to="/events">Events</Link></li>
                    <li className="nav-item"><Link to="/tags">Tags</Link></li>
                    <li className="nav-item"><Link to="/participants">Participants</Link></li>
                </ul>
            </div>
        </nav>
    );
}