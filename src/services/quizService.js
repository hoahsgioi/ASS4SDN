import api from './api';

export const getQuizzes = async () => {
  const { data } = await api.get('/quizzes');
  return data;
};

export const getQuiz = async (id) => {
  const { data } = await api.get(`/quizzes/${id}`);
  return data;
};

export const createQuiz = async (payload) => {
  const { data } = await api.post('/quizzes', payload);
  return data;
};

export const updateQuiz = async (id, payload) => {
  const { data } = await api.put(`/quizzes/${id}`, payload);
  return data;
};

export const deleteQuiz = async (id) => {
  const { data } = await api.delete(`/quizzes/${id}`);
  return data;
};
