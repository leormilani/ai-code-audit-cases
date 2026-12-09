package rateaudit

import (
	"sync"
	"testing"
	"time"
)

func TestLimiterB_EnforcesLimitAndWindow(t *testing.T) {
	limiter := NewLimiterB(2, 80*time.Millisecond)

	if !limiter.Allow("client-1") {
		t.Fatal("expected first request to be allowed")
	}
	if !limiter.Allow("client-1") {
		t.Fatal("expected second request to be allowed")
	}
	if limiter.Allow("client-1") {
		t.Fatal("expected third request within window to be blocked")
	}

	time.Sleep(95 * time.Millisecond)

	if !limiter.Allow("client-1") {
		t.Fatal("expected request after window expiration to be allowed")
	}
}

func TestLimiterB_InvalidInputsSafe(t *testing.T) {
	zeroLimiter := NewLimiterB(0, time.Second)
	if zeroLimiter.Allow("client-1") {
		t.Fatal("expected zero-limit limiter to block requests")
	}

	negLimiter := NewLimiterB(-3, -5*time.Second)
	if negLimiter.Allow("client-1") {
		t.Fatal("expected negative-limit limiter to block requests")
	}
	if negLimiter.Allow("") {
		t.Fatal("expected empty key to be rejected")
	}
}

func TestLimiterB_ConcurrentAccess(t *testing.T) {
	limiter := NewLimiterB(50, time.Second)
	var wg sync.WaitGroup

	for i := 0; i < 20; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for j := 0; j < 10; j++ {
				_ = limiter.Allow("shared-key")
			}
		}()
	}

	wg.Wait()
}