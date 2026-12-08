"use client";

import React, { useState } from "react";
import { Button, Space, Tag, Typography } from "antd";
import {
  PlayCircleOutlined,
  YoutubeOutlined,
} from "@ant-design/icons";
import { TopicVideo } from "@/lib/topic-video-store";

const { Text } = Typography;

export function TopicVideoEmbed({ videos }: { videos: TopicVideo[] }) {
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);

  if (!videos || videos.length === 0) return null;

  return (
    <div
      style={{
        marginTop: 12,
        padding: "12px 14px",
        borderRadius: 10,
        background: "#ffffff",
        border: "1px solid #dbe2ea",
        display: "flex",
        flexDirection: "column",
        gap: 10,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
          flexWrap: "wrap",
        }}
      >
        <Space size={8}>
          <YoutubeOutlined style={{ color: "#dc2626", fontSize: 16 }} />
          <Text strong style={{ fontSize: 13, color: "#0f172a" }}>
            Video Pembahasan Topik Terkait
          </Text>
        </Space>
        <Text type="secondary" style={{ fontSize: 11.5 }}>
          Klik Putar untuk memuat video
        </Text>
      </div>

      {videos.map((video) => {
        const isExpanded = activeVideoId === video.id;
        const embedUrl = `https://www.youtube-nocookie.com/embed/${video.youtubeId}?rel=0${
          video.startSeconds > 0 ? `&start=${video.startSeconds}` : ""
        }`;

        return (
          <div
            key={video.id}
            style={{
              borderRadius: 10,
              border: "1px solid #e2e8f0",
              background: "#f8fafc",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                padding: "10px 12px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 10,
              }}
            >
              <div style={{ minWidth: 0, flex: "1 1 220px" }}>
                <Space size={6} wrap style={{ marginBottom: 2 }}>
                  <Tag color="red" style={{ margin: 0, fontWeight: 600, fontSize: 11 }}>
                    {video.channelName}
                  </Tag>
                  <Text strong style={{ fontSize: 13, color: "#0f172a" }}>
                    {video.videoTitle}
                  </Text>
                </Space>
              </div>

              <Space size={8}>
                <Button
                  size="small"
                  type={isExpanded ? "default" : "primary"}
                  icon={<PlayCircleOutlined />}
                  onClick={() => setActiveVideoId(isExpanded ? null : video.id)}
                  style={
                    isExpanded
                      ? { borderRadius: 8, height: 32 }
                      : {
                          background: "#1b3f68",
                          borderColor: "#1b3f68",
                          borderRadius: 8,
                          height: 32,
                          fontWeight: 600,
                        }
                  }
                >
                  {isExpanded ? "Tutup Video" : "Putar Video"}
                </Button>
              </Space>
            </div>

            {isExpanded && (
              <div
                style={{
                  position: "relative",
                  width: "100%",
                  paddingTop: "56.25%",
                  background: "#0f172a",
                  borderTop: "1px solid #e2e8f0",
                }}
              >
                <iframe
                  src={embedUrl}
                  title={video.videoTitle}
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    border: 0,
                  }}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
