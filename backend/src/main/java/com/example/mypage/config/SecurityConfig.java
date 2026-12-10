package com.example.mypage.config;

import java.io.IOException;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;

import jakarta.servlet.http.HttpServletResponse;

@Configuration
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                // CSRF 対策を有効にする（API も除外しない）。
                // spa() は React などの SPA 向けの設定で、次のように動く。
                //   1. サーバーがトークンを「XSRF-TOKEN」という Cookie に入れて渡す
                //   2. React がその値を「X-XSRF-TOKEN」ヘッダーに入れて POST する
                //   3. サーバーが Cookie とヘッダーの値を照らし合わせ、違えば 403 で拒否する
                .csrf(csrf -> csrf.spa())

                // ログイン状態の確認と、エラー時の応答（/error）は誰でも見られる。それ以外はログインが必要。
                // /error を許可しないと、未ログイン時の CSRF エラー（403）が 401 に置き換わってしまう
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/api/auth/status", "/error").permitAll()
                        .anyRequest().authenticated())

                // ログイン：POST /api/login に loginId と password を送る。
                // 画面遷移（リダイレクト）はせず、結果を JSON で返す（画面の切り替えは React が行う）
                .formLogin(form -> form
                        .loginProcessingUrl("/api/login")
                        .usernameParameter("loginId")
                        .passwordParameter("password")
                        .successHandler((request, response, authentication) -> writeJson(response,
                                HttpStatus.OK, "{\"message\":\"ログインしました\"}"))
                        .failureHandler((request, response, exception) -> writeJson(response,
                                HttpStatus.UNAUTHORIZED, "{\"message\":\"ログイン ID またはパスワードが違います\"}")))

                // ログアウト：POST /api/logout。成功したら 200 を返すだけ
                .logout(logout -> logout
                        .logoutUrl("/api/logout")
                        .logoutSuccessHandler((request, response, authentication) -> response
                                .setStatus(HttpStatus.OK.value())))

                // 未ログインでログインが必要な API を呼んだら、ログイン画面へのリダイレクトではなく 401 を返す
                .exceptionHandling(ex -> ex
                        .authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)));

        return http.build();
    }

    /**
     * パスワードのハッシュ化に BCrypt を使う
     */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    private static void writeJson(HttpServletResponse response, HttpStatus status, String json) throws IOException {
        response.setStatus(status.value());
        response.setContentType("application/json;charset=UTF-8");
        response.getWriter().write(json);
    }
}
