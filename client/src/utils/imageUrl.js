import { SERVER_URL } from '../services/api';

export const resolveImageUrl = (imageUrl) => {
    if (!imageUrl) return null;

    if (
        imageUrl.startsWith('http://') ||
        imageUrl.startsWith('https://') ||
        imageUrl.startsWith('blob:') ||
        imageUrl.startsWith('data:')
    ) {
        return imageUrl;
    }

    if (imageUrl.startsWith('/')) {
        return `${SERVER_URL}${imageUrl}`;
    }

    return `${SERVER_URL}/${imageUrl}`;
};