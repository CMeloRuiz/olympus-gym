/** Pantalla breve mientras se descarga el codigo de una ruta. */
export default function RouteLoader() {
  return (
    <div className="route-loader" role="status" aria-live="polite">
      <span className="route-loader__mark">OLYMPUS</span>
      <span className="route-loader__bar" />
      <span className="sr-only">Cargando...</span>
    </div>
  );
}
