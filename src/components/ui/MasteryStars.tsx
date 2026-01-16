import React from 'react'
import { Star } from 'lucide-react'
import { getMasteryColor, getMasteryLabel } from '@/lib/mastery'
import styles from './MasteryStars.module.css'

interface MasteryStarsProps {
    level: number
    showLabel?: boolean
    size?: 'sm' | 'md' | 'lg'
}

export default function MasteryStars({ level, showLabel = false, size = 'md' }: MasteryStarsProps) {
    const color = getMasteryColor(level)
    const label = getMasteryLabel(level)

    const sizeMap = {
        sm: 16,
        md: 20,
        lg: 24
    }

    const iconSize = sizeMap[size]

    return (
        <div className={styles.container}>
            <div className={styles.stars}>
                {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                        key={star}
                        size={iconSize}
                        fill={star <= level ? color : 'none'}
                        stroke={star <= level ? color : 'var(--text-tertiary)'}
                        className={styles.star}
                    />
                ))}
            </div>
            {showLabel && (
                <span className={styles.label} style={{ color }}>
                    {label}
                </span>
            )}
        </div>
    )
}
