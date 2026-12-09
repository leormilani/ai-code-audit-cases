package jobaudit

import (
	"context"
	"sync"
)

type Job struct {
	ID         string
	Payload    string
	MaxRetries int
}

type DispatcherA struct {
	ch     chan Job
	wg     sync.WaitGroup
	closed bool
}

func NewDispatcherA(workers int, bufferSize int) *DispatcherA {
	if workers < 1 {
		workers = 1
	}
	if bufferSize < 1 {
		bufferSize = 1
	}

	d := &DispatcherA{
		ch: make(chan Job, bufferSize),
	}

	for i := 0; i < workers; i++ {
		d.wg.Add(1)
		go func() {
			defer d.wg.Done()
			for range d.ch {
				// Process job
			}
		}()
	}

	return d
}

func (d *DispatcherA) Submit(ctx context.Context, job Job) error {
	if d.closed {
		return nil
	}
	d.ch <- job
	return nil
}

func (d *DispatcherA) Close() error {
	d.closed = true
	close(d.ch)
	d.wg.Wait()
	return nil
}