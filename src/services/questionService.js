import api from './api';

export const getQuestions = async () => {
  const { data } = await api.get('/questions');
  return data;
};

export const getQuestion = async (id) => {
  const { data } = await api.get(`/questions/${id}`);
  return data;
};

export const createQuestion = async (payload) => {
  const { data } = await api.post('/questions', payload);
  return data;
};

export const updateQuestion = async (id, payload) => {
  const { data } = await api.put(`/questions/${id}`, payload);
  return data;
};

export const deleteQuestion = async (id) => {
  const { data } = await api.delete(`/questions/${id}`);
  return data;
};
