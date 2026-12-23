import "../../styles/statcard.css"

export default function StatCard({ title, value, description, icon }) {
    return (
        <div className="stat-card">
            <div className="stat-card-header">
                <p>{title}</p>
                {icon}
            </div>
            <h2>{value}</h2>
            <span>{description}</span>
        </div>
    );
}