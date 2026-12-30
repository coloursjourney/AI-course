package com.example.taskboard;

import java.time.LocalDate;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CardService {

	private final CardRepository repository;

	public CardService(CardRepository repository) {
		this.repository = repository;
	}

	@Transactional(readOnly = true)
	public List<Card> findAll() {
		return repository.findAllByOrderByPositionAscIdAsc();
	}

	/** 列の一番下にカードを追加する。 */
	@Transactional
	public Card add(String title, String description, String status, String priority, LocalDate dueDate) {
		return repository.save(
				new Card(title, description, status, priority, dueDate, repository.nextPosition(status)));
	}
}
