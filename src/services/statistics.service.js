import api from './api';

export const StatisticsService = {
  getOverview(fromDate, toDate) {
    const params = {};
    if (fromDate) params.fromDate = fromDate;
    if (toDate) params.toDate = toDate;
    return api.get('/statistics/overview', { params });
  }
};
