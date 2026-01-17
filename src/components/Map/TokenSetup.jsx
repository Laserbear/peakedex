import { useState } from 'react';

export function TokenSetup({ onSubmit }) {
  const [inputToken, setInputToken] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = inputToken.trim();

    if (!trimmed) {
      setError('Please enter a token');
      return;
    }

    if (!trimmed.startsWith('pk.')) {
      setError('Token should start with "pk." (public token)');
      return;
    }

    if (trimmed.length < 50) {
      setError('Token appears too short');
      return;
    }

    onSubmit(trimmed);
  };

  return (
    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <div className="max-w-md w-full mx-4">
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">&#x26F0;</div>
          <h1 className="text-2xl font-bold text-white mb-2">Peak Tracker</h1>
          <p className="text-gray-400">3D Mountain Route Collection</p>
        </div>

        <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
          <h2 className="text-lg font-semibold text-white mb-2">Mapbox Token Required</h2>
          <p className="text-gray-400 text-sm mb-4">
            To display 3D terrain, you need a free Mapbox access token.
            Your token is stored locally in your browser and never sent to any server.
          </p>

          <form onSubmit={handleSubmit}>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Public Access Token
            </label>
            <input
              type="text"
              value={inputToken}
              onChange={(e) => {
                setInputToken(e.target.value);
                setError('');
              }}
              placeholder="pk.eyJ1Ijoi..."
              className="w-full bg-gray-900 text-white placeholder-gray-500 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 border border-gray-600"
            />

            {error && (
              <p className="mt-2 text-sm text-red-400">{error}</p>
            )}

            <button
              type="submit"
              className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-colors"
            >
              Save Token & Continue
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-gray-700">
            <p className="text-xs text-gray-500 mb-3">
              Don't have a token? Get one free:
            </p>
            <ol className="text-xs text-gray-400 space-y-1.5 list-decimal list-inside">
              <li>
                Go to{' '}
                <a
                  href="https://account.mapbox.com/auth/signup/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-400 hover:underline"
                >
                  mapbox.com/signup
                </a>
              </li>
              <li>Create a free account</li>
              <li>Copy your "Default public token" from the dashboard</li>
            </ol>
            <p className="text-xs text-gray-500 mt-3">
              Free tier: 50,000 map loads/month
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TokenSetup;
