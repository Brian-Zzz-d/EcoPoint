// Tarjeta de un residuo. Es un <button> para poder usarla con teclado.
export default function WasteCard({ item, onSelect }) {
  return (
    <button type="button" className="wf-card wf-card-button" onClick={() => onSelect(item)}>
      <span className="waste-card-main">
        <span className="waste-card-icon" aria-hidden="true">♻</span>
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