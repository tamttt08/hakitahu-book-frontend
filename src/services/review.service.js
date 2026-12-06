import api from './api';

export const ReviewService = {
    getReviewsByBook(bookId) {
        return api.get(`/reviews/book/${bookId}`);
    },
    getMyReviewedDetailIds() {
        return api.get('/reviews/my-reviewed-detail-ids');
    },
    getMyReviews() {
        return api.get('/reviews/my-reviews');
    },
    createReview(payload) {
        return api.post('/reviews', payload);
    },
    updateReview(orderDetailId, payload) {
        return api.put(`/reviews/by-detail/${orderDetailId}`, payload);
    },
    adminGetAllReviews() {
        return api.get('/reviews/admin/all');
    },
    adminToggleVisibility(reviewId) {
        return api.put(`/reviews/admin/${reviewId}/toggle-visibility`);
    },
    adminDeleteReview(reviewId) {
        return api.delete(`/reviews/admin/${reviewId}`);
    }
};
