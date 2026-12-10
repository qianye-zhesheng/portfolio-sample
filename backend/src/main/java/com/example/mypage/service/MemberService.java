package com.example.mypage.service;

import org.springframework.stereotype.Service;

import com.example.mypage.dto.MemberForm;
import com.example.mypage.dto.MemberResponse;
import com.example.mypage.entity.Member;
import com.example.mypage.repository.MemberRepository;

@Service
public class MemberService {

    private final MemberRepository memberRepository;

    public MemberService(MemberRepository memberRepository) {
        this.memberRepository = memberRepository;
    }

    public MemberResponse findByLoginId(String loginId) {
        return MemberResponse.from(getMember(loginId));
    }

    public MemberResponse update(String loginId, MemberForm form) {
        Member member = getMember(loginId);
        member.setName(form.name());
        member.setEmail(form.email());
        member.setBirthdate(form.birthdate());
        Member saved = memberRepository.save(member);
        return MemberResponse.from(saved);
    }

    private Member getMember(String loginId) {
        return memberRepository.findByLoginId(loginId)
                .orElseThrow(() -> new IllegalStateException("会員が見つかりません: " + loginId));
    }
}
