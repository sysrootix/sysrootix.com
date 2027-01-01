fn check(&self, key: Key) -> Result<(), u64> {
    let (max, seconds) = match key {
        Key::Feedback(_) => (5, 600),
        _ => (10, 60),
    };
    let mut windows = self.0.lock().unwrap();
    let now = Instant::now();
    if windows.next_gc.is_none_or(|deadline| now >= deadline) {
        windows
            .entries
            .retain(|_, queue| queue.back().is_some_and(|end| *end > now));
        windows.next_gc = Some(now + Duration::from_secs(30));
    }
    if windows.entries.len() >= 65536 && !windows.entries.contains_key(&key) {
        return Err(30);
    }
    let queue = windows.entries.entry(key).or_default();
    while queue.front().is_some_and(|end| *end <= now) {
        queue.pop_front();
    }
    if queue.len() >= max {
        return Err((queue[0] - now).as_secs_f64().ceil() as u64);
    }
    queue.push_back(now + Duration::from_secs(seconds));
    Ok(())
}
}
