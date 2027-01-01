package com.example.taskboard;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.hamcrest.Matchers.contains;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

// テスト用のデータベースを使い、各テストの変更は取り消す
@SpringBootTest(properties = "spring.datasource.url=jdbc:postgresql://localhost:5433/taskboard_test")
@AutoConfigureMockMvc
@Transactional
class TaskboardApplicationTests {

	@Autowired
	MockMvc mvc;

	@Test
	void addedCardAppearsOnBoard() throws Exception {
		mvc.perform(post("/api/cards").contentType(MediaType.APPLICATION_JSON)
				.content("{\"title\":\"資料を作る\",\"dueDate\":\"\"}"))
				.andExpect(status().isCreated());

		mvc.perform(get("/api/board"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.todo[0].title").value("資料を作る"))
				.andExpect(jsonPath("$.todo[0].priority").value("mid"))
				.andExpect(jsonPath("$.todo[0].dueDate").value(""));
	}

	@Autowired
	CardService service;

	@Test
	void keywordMatchesTitleOrDescriptionIgnoringCase() throws Exception {
		service.add("APIを作る", "", "todo", "mid", null);
		service.add("読書", "api の本", "doing", "mid", null);
		service.add("掃除", "", "todo", "mid", null);

		mvc.perform(get("/api/cards").param("keyword", "Api"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.length()").value(2));
	}

	@Test
	void percentAndUnderscoreAreOrdinaryCharacters() throws Exception {
		service.add("達成率 100%", "", "todo", "mid", null);
		service.add("掃除", "", "todo", "mid", null);

		mvc.perform(get("/api/cards").param("keyword", "%"))
				.andExpect(jsonPath("$.length()").value(1));
		mvc.perform(get("/api/cards").param("keyword", "_"))
				.andExpect(jsonPath("$.length()").value(0));
	}

	@Test
	void conditionsAreCombined() throws Exception {
		service.add("対象", "", "doing", "high", null);
		service.add("状態が違う", "", "todo", "high", null);
		service.add("優先順位が違う", "", "doing", "low", null);

		mvc.perform(get("/api/cards").param("status", "doing").param("priority", "high"))
				.andExpect(jsonPath("$.length()").value(1))
				.andExpect(jsonPath("$[0].title").value("対象"))
				.andExpect(jsonPath("$[0].status").value("doing"));
	}

	@Test
	void unknownStatusOrPriorityIsRejected() throws Exception {
		mvc.perform(get("/api/cards").param("status", "x")).andExpect(status().isBadRequest());
		mvc.perform(get("/api/cards").param("priority", "x")).andExpect(status().isBadRequest());
	}

	@Test
	void cardIsFoundById() throws Exception {
		Card card = service.add("対象", "説明", "todo", "mid", null);

		mvc.perform(get("/api/cards/{id}", card.getId()))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.title").value("対象"))
				.andExpect(jsonPath("$.description").value("説明"));
		mvc.perform(get("/api/cards/{id}", card.getId() + 1)).andExpect(status().isNotFound());
	}

	@Test
	void cardIsEdited() throws Exception {
		Card card = service.add("前", "", "doing", "mid", null);

		mvc.perform(put("/api/cards/{id}", card.getId()).contentType(MediaType.APPLICATION_JSON)
				.content("{\"title\":\"後\",\"description\":\"説明\",\"priority\":\"high\",\"dueDate\":\"2027-01-05\"}"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.title").value("後"))
				.andExpect(jsonPath("$.description").value("説明"))
				.andExpect(jsonPath("$.priority").value("high"))
				.andExpect(jsonPath("$.dueDate").value("2027-01-05"))
				.andExpect(jsonPath("$.status").value("doing"));
	}

	@Test
	void invalidEditAndMoveAreRejected() throws Exception {
		Card card = service.add("対象", "", "todo", "mid", null);
		String valid = "{\"title\":\"a\",\"description\":\"\",\"priority\":\"mid\"}";

		mvc.perform(put("/api/cards/{id}", card.getId()).contentType(MediaType.APPLICATION_JSON)
				.content("{\"title\":\" 　\",\"description\":\"\",\"priority\":\"mid\"}"))
				.andExpect(status().isBadRequest());
		mvc.perform(put("/api/cards/{id}", card.getId() + 1).contentType(MediaType.APPLICATION_JSON).content(valid))
				.andExpect(status().isNotFound());
		mvc.perform(put("/api/cards/{id}/position", card.getId()).contentType(MediaType.APPLICATION_JSON)
				.content("{\"status\":\"todo\",\"position\":-1}"))
				.andExpect(status().isBadRequest());
		mvc.perform(put("/api/cards/{id}/position", card.getId() + 1).contentType(MediaType.APPLICATION_JSON)
				.content("{\"status\":\"todo\",\"position\":0}"))
				.andExpect(status().isNotFound());
	}

	@Test
	void cardMovesWithinAndBetweenColumns() throws Exception {
		service.add("A", "", "todo", "mid", null);
		service.add("B", "", "todo", "mid", null);
		Card c = service.add("C", "", "todo", "mid", null);
		service.add("D", "", "done", "mid", null);

		move(c, "todo", 0);
		mvc.perform(get("/api/board"))
				.andExpect(jsonPath("$.todo[*].title", contains("C", "A", "B")));

		move(c, "done", 1);
		mvc.perform(get("/api/board"))
				.andExpect(jsonPath("$.todo[*].title", contains("A", "B")))
				.andExpect(jsonPath("$.done[*].title", contains("D", "C")));

		// 件数より大きい位置は、一番下になる
		move(c, "doing", 99);
		mvc.perform(get("/api/board"))
				.andExpect(jsonPath("$.doing[*].title", contains("C")));
	}

	@Test
	void cardIsDeletedAndColumnIsRenumbered() throws Exception {
		Card a = service.add("A", "", "todo", "mid", null);
		Card b = service.add("B", "", "todo", "mid", null);
		Card c = service.add("C", "", "todo", "mid", null);

		mvc.perform(delete("/api/cards/{id}", b.getId())).andExpect(status().isNoContent());

		mvc.perform(get("/api/board"))
				.andExpect(jsonPath("$.todo[*].title", contains("A", "C")));
		mvc.perform(get("/api/cards/{id}", b.getId())).andExpect(status().isNotFound());
		mvc.perform(delete("/api/cards/{id}", b.getId())).andExpect(status().isNotFound());

		// 詰め直した後に追加すると、一番下に入る
		move(c, "todo", 0);
		service.add("D", "", "todo", "mid", null);
		mvc.perform(get("/api/board"))
				.andExpect(jsonPath("$.todo[*].title", contains("C", "A", "D")));
	}

	@Test
	void boardIsReplacedByBackup() throws Exception {
		service.add("前のカード", "", "todo", "mid", null);

		mvc.perform(put("/api/board").contentType(MediaType.APPLICATION_JSON).content("""
				{"todo": [{"id": "9", "title": "A", "description": "", "dueDate": ""},
				          {"id": "9", "title": "B", "description": "説明", "dueDate": "2027-01-05", "priority": "high"}],
				 "doing": [], "done": [{"title": "C", "description": ""}]}"""))
				.andExpect(status().isOk());

		mvc.perform(get("/api/board"))
				.andExpect(jsonPath("$.todo[*].title", contains("A", "B")))
				.andExpect(jsonPath("$.todo[0].priority").value("mid"))
				.andExpect(jsonPath("$.todo[1].dueDate").value("2027-01-05"))
				.andExpect(jsonPath("$.done[*].title", contains("C")));
	}

	@Test
	void invalidBackupChangesNothing() throws Exception {
		service.add("残るカード", "", "todo", "mid", null);

		for (String body : new String[] {
				"{\"todo\": [], \"doing\": []}",
				"{\"todo\": [{\"title\": \" \", \"description\": \"\"}], \"doing\": [], \"done\": []}",
				"{\"todo\": [null], \"doing\": [], \"done\": []}",
				"{\"todo\": [{\"title\": \"a\", \"description\": \"\", \"dueDate\": \"x\"}], \"doing\": [], \"done\": []}" }) {
			mvc.perform(put("/api/board").contentType(MediaType.APPLICATION_JSON).content(body))
					.andExpect(status().isBadRequest());
		}
		mvc.perform(get("/api/board"))
				.andExpect(jsonPath("$.todo[*].title", contains("残るカード")));
	}

	private void move(Card card, String status, int position) throws Exception {
		mvc.perform(put("/api/cards/{id}/position", card.getId()).contentType(MediaType.APPLICATION_JSON)
				.content("{\"status\":\"" + status + "\",\"position\":" + position + "}"))
				.andExpect(status().isOk());
	}

	@Test
	void blankTitleIsRejected() throws Exception {
		mvc.perform(post("/api/cards").contentType(MediaType.APPLICATION_JSON)
				.content("{\"title\":\" 　\"}"))
				.andExpect(status().isBadRequest());
	}
}
