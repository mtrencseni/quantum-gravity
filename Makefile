LATEXMK ?= latexmk
PYTHON  ?= python3

# Generated files land under build/, which is disposable.
BUILD := $(CURDIR)/build
TUTORIAL_DIR := tutorial

.PHONY: all tutorial numbers web clean

all: tutorial

# recompute every number quoted in the text
numbers:
	cd $(TUTORIAL_DIR) && $(PYTHON) calc.py > calc.out

tutorial: numbers
	mkdir -p $(BUILD)/tutorial
	cd $(TUTORIAL_DIR) && $(LATEXMK) -pdf -interaction=nonstopmode -halt-on-error \
		-outdir=$(BUILD)/tutorial tutorial.tex
	cp $(BUILD)/tutorial/tutorial.pdf $(TUTORIAL_DIR)/tutorial.pdf

# regenerate the web version of the text (webapp/site/index.html, figures, PDF copy)
web: tutorial
	$(PYTHON) webapp/tools/build_text.py

clean:
	rm -rf $(BUILD)
