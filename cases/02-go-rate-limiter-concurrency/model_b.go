package rateaudit

import (
	"sync"
	"time"
)

type LimiterB struct {
	mu       sync.Mutex
	limit    int
	window   time.Duration
	requests map[string][]time.Time
}

func NewLimiterB(limit int, window time.Duration) *LimiterB {
	if limit < 0 {
		limit = 0
	}
	if window <= 0 {
		window = time.Second
	}

	return &LimiterB{
		limit:    limit,
		window:   window,
		requests: make(map[string][]time.Time),
	}
}

func (l *LimiterB) Allow(key string) bool {
	l.mu.Lock()
	defer l.mu.Unlock()

	if l.limit == 0 || key == "" {
		return false
	}

	now := time.Now()
	cutoff := now.Add(-l.window)

	existing := l.requests[key]
	valid := existing[:0]
	for _, t := range existing {
		if t.After(cutoff) {
			valid = append(valid, t)
		}
	}

	if len(valid) >= l.limit {
		l.requests[key] = valid
		return false
	}

	valid = append(valid, now)
	l.requests[key] = valid
	return true
}