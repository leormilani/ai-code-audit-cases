package jobaudit

import (
	"context"
	"errors"
	"sync"
	"testing"
	"time"
)

func TestDispatcherB_ValidationAndContext(t *testing.T) {
	d := NewDispatcherB(2, 4)
	defer d.Close()

	ctx := context.Background()

	if err := d.Submit(ctx, Job{ID: "   ", MaxRetries: 1}); !errors.Is(err, ErrInvalidJobID) {
		t.Fatalf("expected ErrInvalidJobID, got %v", err)
	}

	if err := d.Submit(ctx, Job{ID: "job-1", MaxRetries: -1}); !errors.Is(err, ErrInvalidRetries) {
		t.Fatalf("expected ErrInvalidRetries, got %v", err)
	}

	canceledCtx, cancel := context.WithCancel(context.Background())
	cancel()
	if err := d.Submit(canceledCtx, Job{ID: "job-2", MaxRetries: 1}); !errors.Is(err, context.Canceled) {
		t.Fatalf("expected context.Canceled, got %v", err)
	}
}

func TestDispatcherB_ConcurrentSubmitAndClose(t *testing.T) {
	d := NewDispatcherB(4, 16)
	ctx, cancel := context.WithTimeout(context.Background(), time.Second)
	defer cancel()

	var wg sync.WaitGroup
	for i := 0; i < 15; i++ {
		wg.Add(1)
		go func(n int) {
			defer wg.Done()
			for j := 0; j < 10; j++ {
				_ = d.Submit(ctx, Job{
					ID:         "job",
					Payload:    "payload",
					MaxRetries: 2,
				})
			}
		}(i)
	}

	wg.Wait()

if err := d.Close(); err != nil {
		t.Fatalf("unexpected error on Close: %v", err)
	}

	if err := d.Submit(context.Background(), Job{ID: "after-close", MaxRetries: 0}); !errors.Is(err, ErrDispatcherClosed) {
		t.Fatalf("expected ErrDispatcherClosed after Close, got %v", err)
	}	
}