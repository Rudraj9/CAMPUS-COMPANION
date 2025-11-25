import { useState, useEffect } from 'react';
import axiosInstance from '../api/axiosInstance';
import MoodHistoryList from '../components/MoodHistoryList';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Textarea from '../components/ui/Textarea';
import PageWrapper from '../components/ui/PageWrapper';

const MoodPage = () => {
  const [moodType, setMoodType] = useState('');
  const [note, setNote] = useState('');
  const [moods, setMoods] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const moodOptions = [
    { value: 'happy', label: 'Happy', emoji: '😊', color: 'from-green-400 to-green-600' },
    { value: 'ok', label: 'OK', emoji: '😐', color: 'from-blue-400 to-blue-600' },
    { value: 'stressed', label: 'Stressed', emoji: '😰', color: 'from-orange-400 to-orange-600' },
    { value: 'overwhelmed', label: 'Overwhelmed', emoji: '😵', color: 'from-red-400 to-red-600' },
    { value: 'sad', label: 'Sad', emoji: '😢', color: 'from-purple-400 to-purple-600' },
  ];

  useEffect(() => {
    loadMoodHistory();
  }, []);

  const loadMoodHistory = async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.get('/mood/history');
      // Backend returns array directly, not nested in { moods: [...] }
      setMoods(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Error loading mood history:', error);
      alert('Failed to load mood history');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!moodType) {
      alert('Please select a mood');
      return;
    }

    setSubmitting(true);
    try {
      await axiosInstance.post('/mood/checkin', {
        moodType,
        note: note.trim() || undefined,
      });
      setMoodType('');
      setNote('');
      alert('Mood check-in recorded!');
      loadMoodHistory();
    } catch (error) {
      console.error('Error submitting mood:', error);
      alert(error.response?.data?.error || 'Failed to record mood');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageWrapper title="Mood Check-in">
      <div className="space-y-6">
        {/* Mood Check-in Card */}
        <Card>
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">How are you feeling today?</h2>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
              {moodOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setMoodType(option.value)}
                  className={`p-6 rounded-xl border-2 transition-all duration-200 transform hover:scale-105 ${
                    moodType === option.value
                      ? `border-blue-500 bg-gradient-to-br ${option.color} text-white shadow-lg scale-105`
                      : 'border-gray-200 bg-gray-50 hover:border-gray-300 text-gray-700'
                  }`}
                >
                  <div className="text-4xl mb-2">{option.emoji}</div>
                  <div className="font-medium">{option.label}</div>
                </button>
              ))}
            </div>

            <Textarea
              label="Note (optional)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add a note about how you're feeling..."
              rows="4"
            />

            <Button
              type="submit"
              disabled={submitting || !moodType}
              className="w-full md:w-auto"
            >
              {submitting ? 'Recording...' : 'Record Mood'}
            </Button>
          </form>
        </Card>

        {/* Mood History Card */}
        <Card>
          {loading ? (
            <div className="text-center py-8 text-gray-500">Loading mood history...</div>
          ) : (
            <MoodHistoryList moods={moods} />
          )}
        </Card>
      </div>
    </PageWrapper>
  );
};

export default MoodPage;
