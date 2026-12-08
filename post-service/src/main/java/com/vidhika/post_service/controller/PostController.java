package com.vidhika.post_service.controller;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.vidhika.post_service.dto.CreatePostRequest;
import com.vidhika.post_service.dto.PostResponse;
import com.vidhika.post_service.dto.UpdatePostRequest;
import com.vidhika.post_service.service.PostService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/posts")
@RequiredArgsConstructor
public class PostController {

    private final PostService postService;

    // POST /api/v1/posts (JSON)
    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<PostResponse> createPostJson(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody CreatePostRequest request) throws IOException {

        UUID userId = UUID.fromString(jwt.getSubject());
        PostResponse response = postService.createPost(userId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // POST /api/v1/posts (Multipart FormData with media files)
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<PostResponse> createPostMultipart(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @ModelAttribute CreatePostRequest request) throws IOException {

        UUID userId = UUID.fromString(jwt.getSubject());
        PostResponse response = postService.createPost(userId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // GET /api/v1/posts/{postId}
    @GetMapping("/{postId}")
    public ResponseEntity<PostResponse> getPost(@PathVariable UUID postId) {
        PostResponse response = postService.getPost(postId);
        return ResponseEntity.ok(response);
    }

    // GET /api/v1/posts/my
    @GetMapping("/my")
    public ResponseEntity<List<PostResponse>> getMyPosts(@AuthenticationPrincipal Jwt jwt) {
        UUID userId = UUID.fromString(jwt.getSubject());
        List<PostResponse> responses = postService.getMyPosts(userId);
        return ResponseEntity.ok(responses);
    }

    // GET /api/v1/posts/user/{userId}
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<PostResponse>> getUserPosts(@PathVariable UUID userId) {
        List<PostResponse> responses = postService.getMyPosts(userId);
        return ResponseEntity.ok(responses);
    }

    // GET /api/v1/posts/hackathon/{hackathonId}
    @GetMapping("/hackathon/{hackathonId}")
    public ResponseEntity<List<PostResponse>> getPostsByHackathon(@PathVariable UUID hackathonId) {
        List<PostResponse> responses = postService.getPostsByHackathonId(hackathonId);
        return ResponseEntity.ok(responses);
    }

    // PUT /api/v1/posts/{postId} (JSON)
    @PutMapping(value = "/{postId}", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<PostResponse> updatePostJson(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID postId,
            @Valid @RequestBody UpdatePostRequest request) throws IOException {

        UUID userId = UUID.fromString(jwt.getSubject());
        PostResponse response = postService.updatePost(postId, userId, request);
        return ResponseEntity.ok(response);
    }

    // PUT /api/v1/posts/{postId} (Multipart FormData)
    @PutMapping(value = "/{postId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<PostResponse> updatePostMultipart(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID postId,
            @Valid @ModelAttribute UpdatePostRequest request) throws IOException {

        UUID userId = UUID.fromString(jwt.getSubject());
        PostResponse response = postService.updatePost(postId, userId, request);
        return ResponseEntity.ok(response);
    }

    // DELETE /api/v1/posts/{postId}
    @DeleteMapping("/{postId}")
    public ResponseEntity<Void> deletePost(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID postId) throws JsonProcessingException {

        UUID userId = UUID.fromString(jwt.getSubject());
        postService.deletePost(postId, userId);
        return ResponseEntity.noContent().build();
    }
}
