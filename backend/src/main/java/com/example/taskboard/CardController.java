package com.example.taskboard;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.stream.IntStream;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.PositiveOrZero;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
public class CardController {

	private final CardService service;

	public CardController(CardService service) {
		this.service = service;
	}

	record NewCard(
			// 全角の空白だけのタスク名も不可にする
			@NotNull @Pattern(regexp = "(?sU).*\\S.*") String title,
			String description,
			@Pattern(regexp = "todo|doing|done") String status,
			@Pattern(regexp = "high|mid|low") String priority,
			LocalDate dueDate) {
	}

	record CardJson(String id, String title, String description, String dueDate, String priority) {

		static CardJson of(Card card) {
			return new CardJson(String.valueOf(card.getId()), card.getTitle(), card.getDescription(),
					Objects.toString(card.getDueDate(), ""), card.getPriority());
		}
	}

	record Board(List<CardJson> todo, List<CardJson> doing, List<CardJson> done) {
	}

	// バックアップのファイルの内容。id は使わず、採番し直す
	record ImportCard(
			@NotNull @Pattern(regexp = "(?sU).*\\S.*") String title,
			@NotNull String description,
			@Pattern(regexp = "high|mid|low") String priority,
			LocalDate dueDate) {
	}

	record ImportBoard(
			@NotNull List<@NotNull @Valid ImportCard> todo,
			@NotNull List<@NotNull @Valid ImportCard> doing,
			@NotNull List<@NotNull @Valid ImportCard> done) {
	}

	@PutMapping("/board")
	Board replace(@Valid @RequestBody ImportBoard request) {
		List<Card> cards = new ArrayList<>();
		cards.addAll(imported(request.todo(), "todo"));
		cards.addAll(imported(request.doing(), "doing"));
		cards.addAll(imported(request.done(), "done"));
		service.replaceAll(cards);
		return board();
	}

	// 配列の順番を、列の中の順番にする
	private static List<Card> imported(List<ImportCard> column, String status) {
		return IntStream.range(0, column.size()).mapToObj(i -> {
			ImportCard card = column.get(i);
			return new Card(card.title(), card.description(), status,
					Objects.requireNonNullElse(card.priority(), "mid"), card.dueDate(), i);
		}).toList();
	}

	@GetMapping("/board")
	Board board() {
		List<Card> cards = service.findAll();
		return new Board(column(cards, "todo"), column(cards, "doing"), column(cards, "done"));
	}

	// 条件に合うカードは列に分けずに返すため、状態も含める
	record CardDetail(String id, String title, String description, String status, String dueDate, String priority) {

		static CardDetail of(Card card) {
			return new CardDetail(String.valueOf(card.getId()), card.getTitle(), card.getDescription(),
					card.getStatus(), Objects.toString(card.getDueDate(), ""), card.getPriority());
		}
	}

	@GetMapping("/cards")
	List<CardDetail> search(
			@RequestParam(required = false) String keyword,
			@RequestParam(required = false) @Pattern(regexp = "todo|doing|done") String status,
			@RequestParam(required = false) @Pattern(regexp = "high|mid|low") String priority) {
		return service.search(keyword, status, priority).stream().map(CardDetail::of).toList();
	}

	@GetMapping("/cards/{id}")
	CardDetail find(@PathVariable long id) {
		return service.find(id)
				.map(CardDetail::of)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
	}

	@PostMapping("/cards")
	@ResponseStatus(HttpStatus.CREATED)
	CardJson add(@Valid @RequestBody NewCard request) {
		return CardJson.of(service.add(
				request.title(),
				Objects.requireNonNullElse(request.description(), ""),
				Objects.requireNonNullElse(request.status(), "todo"),
				Objects.requireNonNullElse(request.priority(), "mid"),
				request.dueDate()));
	}

	record CardEdit(
			@NotNull @Pattern(regexp = "(?sU).*\\S.*") String title,
			@NotNull String description,
			@NotNull @Pattern(regexp = "high|mid|low") String priority,
			LocalDate dueDate) {
	}

	record CardMove(
			@NotNull @Pattern(regexp = "todo|doing|done") String status,
			@NotNull @PositiveOrZero Integer position) {
	}

	@PutMapping("/cards/{id}")
	CardDetail update(@PathVariable long id, @Valid @RequestBody CardEdit request) {
		return service.update(id, request.title(), request.description(), request.priority(), request.dueDate())
				.map(CardDetail::of)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
	}

	@PutMapping("/cards/{id}/position")
	CardDetail move(@PathVariable long id, @Valid @RequestBody CardMove request) {
		return service.move(id, request.status(), request.position())
				.map(CardDetail::of)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
	}

	@DeleteMapping("/cards/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	void delete(@PathVariable long id) {
		if (!service.delete(id)) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND);
		}
	}

	private static List<CardJson> column(List<Card> cards, String status) {
		return cards.stream().filter(card -> card.getStatus().equals(status)).map(CardJson::of).toList();
	}
}
