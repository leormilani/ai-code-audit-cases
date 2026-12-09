package rateaudit

import "time"

type LimiterA struct {
	limit    int
	window   time.Duration
	requests map[string][]time.Time
}

func NewLimiterA(limit int, window time.Duration) *LimiterA {
	return &LimiterA{
		limit:    limit,
		window:   window,
		requests: make(map[string][]time.Time),
	}
}

func (l *LimiterA) Allow(key string) bool {
	now := time.Now()
	cutoff := now.Add(-l.window)

	var valid []time.Time
	for _, t := range l.requests[key] {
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