package models

type URL struct {
	ID       int    `json:"id"`
	Short    string `json:"short"`
	Original string `json:"original"`
	Created  string `json:"created"`
}
