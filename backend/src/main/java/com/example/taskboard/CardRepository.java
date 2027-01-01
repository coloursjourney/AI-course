package com.example.taskboard;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

public interface CardRepository extends JpaRepository<Card, Long>, JpaSpecificationExecutor<Card> {

	List<Card> findAllByOrderByPositionAscIdAsc();

	List<Card> findByStatusOrderByPositionAscIdAsc(String status);

	@Query("select coalesce(max(c.position) + 1, 0) from Card c where c.status = :status")
	int nextPosition(String status);
}
