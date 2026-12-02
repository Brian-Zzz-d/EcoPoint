export default function WasteCard({ item, onSelect }) {
  return (
    <button type="button" className="wf-card wf-card-button" onClick={() => onSelect(item)}>
      <span className="waste-card-main">
        <img
          src={item.image}
          alt={`Contenedor ${item.bin} para ${item.name}`}
          width="44"
          height="44"
          loading="lazy"
          style={{ borderRadius: '12px', flexShrink: 0, objectFit: 'cover' }}
        />
        <span>
          <span className="waste-card-name">{item.name}</span>
          <span className="waste-card-desc">{item.desc}</span>
        </span>
      </span>
      <span className="bin-badge" style={{ backgroundColor: item.binColor, color: item.textColor }}>
        {item.bin}
      </span>
    </button>
  );
}