import "../../styles/totalcard.css"

export default function TotalCard ({title, value, description, icon}) {
    return (
        <div className="total-card">
            <div className="total-card-header">
                <p>{title}</p>
                {icon}
            </div>
            <h2>{value}</h2>
            <span>{description}</span>
        </div>
    )
}