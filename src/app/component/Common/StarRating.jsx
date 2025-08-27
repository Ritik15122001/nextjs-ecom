import React from "react";

const StarRating = ({ rating }) => {
    const starSize = 14; // Made smaller as requested

    return (
        <div className="star-rating" style={{ display: 'flex', gap: '2px' }}>
            {[...Array(5)].map((_, i) => {
                const currentStar = i + 1;

                if (rating >= currentStar) {
                    // Full star - rating is >= current star number
                    return (
                        <svg
                            key={i}
                            width={starSize}
                            height={starSize}
                            viewBox="0 0 24 24"
                            style={{ display: 'block' }}
                        >
                            <path
                                d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"
                                fill="#ffc107"
                            />
                        </svg>
                    );
                } else if (rating > i && rating < currentStar) {
                    // Partial star - rating is between current index and current star
                    const percentage = ((rating - i) * 100);
                    const gradientId = `gradient-${i}-${rating.toString().replace('.', '-')}`;
                    return (
                        <svg
                            key={i}
                            width={starSize}
                            height={starSize}
                            viewBox="0 0 24 24"
                            style={{ display: 'block' }}
                        >
                            <defs>
                                <linearGradient id={gradientId}>
                                    <stop offset={`${percentage}%`} stopColor="#ffc107" />
                                    <stop offset={`${percentage}%`} stopColor="#e0e0e0" />
                                </linearGradient>
                            </defs>
                            <path
                                d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"
                                fill={`url(#${gradientId})`}
                            />
                        </svg>
                    );
                } else {
                    // Empty star - rating is less than current star
                    return (
                        <svg
                            key={i}
                            width={starSize}
                            height={starSize}
                            viewBox="0 0 24 24"
                            style={{ display: 'block' }}
                        >
                            <path
                                d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"
                                fill="#e0e0e0"
                            />
                        </svg>
                    );
                }
            })}
        </div>
    );
};

export default StarRating;