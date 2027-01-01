package com.example.taskboard;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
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

	@Transactional(readOnly = true)
	public Optional<Card> find(long id) {
		return repository.findById(id);
	}

	/** 指定された条件をすべて満たすカードを返す。null か空の条件は使わない。 */
	@Transactional(readOnly = true)
	public List<Card> search(String keyword, String status, String priority) {
		List<Specification<Card>> conditions = new ArrayList<>();
		if (keyword != null && !keyword.isEmpty()) {
			// % と _ は、普通の文字として探す
			String pattern = "%" + keyword.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_") + "%";
			conditions.add((card, query, cb) -> cb.or(
					cb.like(cb.lower(card.get("title")), cb.lower(cb.literal(pattern)), '\\'),
					cb.like(cb.lower(card.get("description")), cb.lower(cb.literal(pattern)), '\\')));
		}
		if (status != null && !status.isEmpty()) {
			conditions.add((card, query, cb) -> cb.equal(card.get("status"), status));
		}
		if (priority != null && !priority.isEmpty()) {
			conditions.add((card, query, cb) -> cb.equal(card.get("priority"), priority));
		}
		return repository.findAll(Specification.allOf(conditions), Sort.by("status", "position", "id"));
	}

	/** 列の一番下にカードを追加する。 */
	@Transactional
	public Card add(String title, String description, String status, String priority, LocalDate dueDate) {
		return repository.save(
				new Card(title, description, status, priority, dueDate, repository.nextPosition(status)));
	}

	@Transactional
	public Optional<Card> update(long id, String title, String description, String priority, LocalDate dueDate) {
		Optional<Card> found = repository.findById(id);
		found.ifPresent(card -> card.edit(title, description, priority, dueDate));
		return found;
	}

	/** カードを status の列の position 番目（0 が一番上）へ移し、順番を振り直す。 */
	@Transactional
	public Optional<Card> move(long id, String status, int position) {
		Optional<Card> found = repository.findById(id);
		found.ifPresent(card -> {
			String from = card.getStatus();
			List<Card> source = column(from);
			List<Card> target = from.equals(status) ? source : column(status);
			source.remove(card);
			target.add(Math.min(position, target.size()), card);
			renumber(source, from);
			renumber(target, status);
		});
		return found;
	}

	/** カードを削除し、同じ列の順番を詰める。カードがなければ false。 */
	@Transactional
	public boolean delete(long id) {
		Optional<Card> found = repository.findById(id);
		found.ifPresent(card -> {
			List<Card> cards = column(card.getStatus());
			cards.remove(card);
			repository.delete(card);
			renumber(cards, card.getStatus());
		});
		return found.isPresent();
	}

	/** 全カードを置き換える。途中で失敗した場合は、何も変わらない。 */
	@Transactional
	public void replaceAll(List<Card> cards) {
		repository.deleteAllInBatch();
		repository.saveAll(cards);
	}

	private List<Card> column(String status) {
		return new ArrayList<>(repository.findByStatusOrderByPositionAscIdAsc(status));
	}

	private static void renumber(List<Card> cards, String status) {
		for (int i = 0; i < cards.size(); i++) {
			cards.get(i).place(status, i);
		}
	}
}
