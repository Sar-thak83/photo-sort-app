import Icon from './Icon';

export default function ProcessingStatus() {
  return (
    <div className="outcome" role="status">
      <div className="scan-symbol" aria-hidden="true">
        <Icon name="focus" />
        <span />
      </div>
      <div className="state-heading">
        <h2>Looking for your photos</h2>
        <p>We’re comparing your portrait with the event album. Large albums may take a few minutes.</p>
      </div>
    </div>
  );
}
