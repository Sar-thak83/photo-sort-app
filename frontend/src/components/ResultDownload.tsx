import Icon from './Icon';

export default function ResultDownload({ resultUrl, userName, matchCount, onReset }: {
  resultUrl: string;
  userName: string;
  matchCount: number;
  onReset: () => void;
}) {
  return (
    <div className="outcome result">
      <div className="state-heading">
        <h2>Your photos are ready</h2>
        <p>Here’s your collection, {userName}.</p>
      </div>
      <div className="match-total">
        <strong>{matchCount}</strong>
        <span>{matchCount === 1 ? 'matching photo' : 'matching photos'}</span>
      </div>
      <div className="actions">
        <button type="button" className="quiet-action" onClick={onReset}>Start over</button>
        <a href={resultUrl} download className="primary-action">Download ZIP <Icon name="download" /></a>
      </div>
    </div>
  );
}
