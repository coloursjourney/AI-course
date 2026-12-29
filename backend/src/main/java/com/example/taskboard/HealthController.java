package com.example.taskboard;

import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
class HealthController {

	// 画面とサーバーがつながっているかの確認用
	@GetMapping("/api/health")
	Map<String, String> health() {
		return Map.of("status", "ok");
	}
}
