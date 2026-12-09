package jobaudit

import (
	"context"
	"errors"
	"strings"
	"sync"
)

var (
	ErrDispatcherClosed = errors.New("dispatcher is closed")
	ErrInvalidJobID     = errors.New("job ID cannot be empty")
	ErrInvalidRetries   = errors.New("job MaxRetries must be non-negative")
)

type DispatcherB struct {
	mu        sync.RWMutex
	ch        chan Job
	wg        sync.WaitGroup
	closed    bool
	closeOnce sync.Once
	processed int
}

func NewDispatcherB(workers int, bufferSize int) *DispatcherB {
	if workers < 1 {
		workers = 1
	}
	if bufferSize < 1 {
		bufferSize = 1
	}

	d := &DispatcherB{
		ch: make(chan Job, bufferSize),
	}

	for i := 0; i < workers; i++ {
		d.wg.Add(1)
		go func() {
			defer d.wg.Done()
			for job := range d.ch {
				_ = job
				d.mu.Lock()
				d.processed++
				d.mu.Unlock()
			}
		}()
	}

	return d
}

func validateJob(job Job) error {
	if strings.TrimSpace(job.ID) == "" {
		return ErrInvalidJobID
	}
	if job.MaxRetries < 0 {
		return ErrInvalidRetries
	}
	return nil
}

func (d *DispatcherB) Submit(ctx context.Context, job Job) error {
	if err := ctx.Err(); err != nil {
		return err
	}

	if err := validateJob(job); err != nil {
		return err
	}

	d.mu.RLock()
	if d.closed {
		d.mu.RUnlock()
		return ErrDispatcherClosed
	}

	select {
	case <-ctx.Done():
		d.mu.RUnlock()
		return ctx.Err()
	case d.ch <- job:
		d.mu.RUnlock()
		return nil
	}
}

func (d *DispatcherB) ProcessedCount() int {
	d.mu.RLock()
	defer d.mu.RUnlock()
	return d.processed
}

func (d *DispatcherB) Close() error {
	d.closeOnce.Do(func() {
		d.mu.Lock()
		d.closed = true
		close(d.ch)
		d.mu.Unlock()
		d.wg.Wait()
	})
	return nil
}