package com.example.taskboard;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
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
	void blankTitleIsRejected() throws Exception {
		mvc.perform(post("/api/cards").contentType(MediaType.APPLICATION_JSON)
				.content("{\"title\":\" 　\"}"))
				.andExpect(status().isBadRequest());
	}
}
