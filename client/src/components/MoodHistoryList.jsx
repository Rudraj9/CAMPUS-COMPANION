const MoodHistoryList = ({ moods }) => {
  const getMoodEmoji = (moodType) => {
    const emojis = {
      happy: '😊',
      ok: '😐',
      stressed: '😰',
      overwhelmed: '😵',
      sad: '😢',
    };
    return emojis[moodType] || '😐';
  };

  const getMoodColor = (moodType) => {
    const colors = {
      happy: 'bg-green-100 text-green-800 border-green-300',
      ok: 'bg-blue-100 text-blue-800 border-blue-300',
      stressed: 'bg-orange-100 text-orange-800 border-orange-300',
      overwhelmed: 'bg-red-100 text-red-800 border-red-300',
      sad: 'bg-purple-100 text-purple-800 border-purple-300',
    };
    return colors[moodType] || 'bg-gray-100 text-gray-800 border-gray-300';
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (!moods || moods.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <div className="text-6xl mb-4">📝</div>
        <p className="text-lg">No mood history yet</p>
        <p className="text-sm mt-2">Start tracking your mood to see your history here</p>
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-xl font-semibold text-gray-800 mb-4">Recent Mood History</h3>
      <div className="space-y-3">
        {moods.map((mood) => (
          <div
            key={mood._id}
            className={`flex items-start gap-4 p-4 rounded-lg border-l-4 ${getMoodColor(mood.moodType)} bg-white shadow-sm hover:shadow-md transition-shadow`}
          >
            <div className="text-3xl flex-shrink-0">{getMoodEmoji(mood.moodType)}</div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <span className="font-semibold capitalize">{mood.moodType}</span>
                <span className="text-xs text-gray-500">{formatDate(mood.createdAt)}</span>
              </div>
              {mood.note && (
                <p className="text-sm text-gray-600 mt-2 italic">"{mood.note}"</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MoodHistoryList;
