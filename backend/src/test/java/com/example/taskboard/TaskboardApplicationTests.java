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

	@Test
	void blankTitleIsRejected() throws Exception {
		mvc.perform(post("/api/cards").contentType(MediaType.APPLICATION_JSON)
				.content("{\"title\":\" 　\"}"))
				.andExpect(status().isBadRequest());
	}
}
