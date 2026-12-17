LATEXMK ?= latexmk
PYTHON  ?= python3

# Generated files land under build/, which is disposable.
BUILD := $(CURDIR)/build
PAPER_DIR := paper

.PHONY: all paper numbers web clean

all: paper

# recompute every number quoted in the text
numbers:
	cd $(PAPER_DIR) && $(PYTHON) calc.py > calc.out

paper: numbers
	mkdir -p $(BUILD)/paper
	cd $(PAPER_DIR) && $(LATEXMK) -pdf -interaction=nonstopmode -halt-on-error \
		-outdir=$(BUILD)/paper paper.tex
	cp $(BUILD)/paper/paper.pdf $(PAPER_DIR)/paper.pdf

# regenerate the web version of the text (webapp/site/index.html, figures, PDF copy)
web: paper
	$(PYTHON) webapp/tools/build_text.py

clean:
	rm -rf $(BUILD)
