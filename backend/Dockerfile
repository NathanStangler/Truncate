FROM golang:1.24-alpine AS builder
WORKDIR /app
COPY go.mod go.sum ./
RUN go mod tidy
COPY . .
RUN go build -o server .
FROM alpine:latest
WORKDIR /root/
COPY --from=builder /app/server .
COPY .env .env
EXPOSE 8080
CMD ["./server"]